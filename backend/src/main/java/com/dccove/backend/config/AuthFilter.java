package com.dccove.backend.config;

import com.dccove.backend.entity.SessionEntity;
import com.dccove.backend.handler.CachedBodyHttpServletRequest;
import com.dccove.backend.handler.RequestContext;
import com.dccove.backend.repository.SessionRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.io.IOException;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;

import static com.dccove.backend.constant.AppConstants.DEFAULT_OPERATOR_SESSION_LENGTH_IN_DAYS;
import static com.dccove.backend.constant.AppConstants.IO_BOUND_ASYNC_EXECUTOR;

@Component
public class AuthFilter extends OncePerRequestFilter {

    private final SessionRepository sessionRepository;
    private final RequestContext requestContext;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final Map<String, Bucket> ipBuckets = new ConcurrentHashMap<>();
    private final Map<String, Bucket> operatorBuckets = new ConcurrentHashMap<>();
    private static final int SC_TOO_MANY_REQUESTS = 429;
    private static final int RATE_LIMIT_CAPACITY = 50;
    private static final Duration RATE_LIMIT_DURATION = Duration.ofSeconds(1);
    private final ExecutorService ioBoundExecutorService;

    public AuthFilter(SessionRepository sessionRepository, RequestContext requestContext,
                      @Qualifier(IO_BOUND_ASYNC_EXECUTOR) ExecutorService ioBoundExecutorService) {
        this.sessionRepository = sessionRepository;
        this.requestContext = requestContext;
        this.ioBoundExecutorService = ioBoundExecutorService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain filterChain)
            throws ServletException, IOException {
        CachedBodyHttpServletRequest request = new CachedBodyHttpServletRequest(req);
        String path = request.getServletPath();
        String clientIpAddress = getClientIpAddress(request);
        requestContext.setClientIpAddress(clientIpAddress);
        // Public third-party webhooks
        if (isThirdPartyPath(path)) {
            filterChain.doFilter(request, res);
            return;
        }
        Bucket ipBucket = ipBuckets.computeIfAbsent(clientIpAddress, key -> createBucket());
        if (!ipBucket.tryConsume(1)) {
            rejectRequestForRateLimit(res);
            return;
        }
        // Public endpoints
        if (isPublicPath(path)) {
            filterChain.doFilter(request, res);
            return;
        }
        // Authorization header
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            res.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Missing token");
            return;
        }
        String token = authHeader.substring(7);
        Optional<SessionEntity> sessionOpt = sessionRepository.findById(token);
        if (sessionOpt.isEmpty() || LocalDateTime.now(ZoneOffset.UTC).isAfter(sessionOpt.get().getExpiry())) {
            res.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Invalid token");
            return;
        }
        SessionEntity session = sessionOpt.get();
        Bucket operatorBucket = operatorBuckets.computeIfAbsent(session.getOperator().getId(), key -> createBucket());
        if (!operatorBucket.tryConsume(1)) {
            rejectRequestForRateLimit(res);
            return;
        }
        // Ownership validation before controller
        if (!validateOwnershipAndSetRequestContext(request, session, res)) {
            return;
        }
        session.setExpiry(LocalDateTime.now(ZoneOffset.UTC).plusDays(DEFAULT_OPERATOR_SESSION_LENGTH_IN_DAYS));
        CompletableFuture.runAsync(() -> {
            sessionRepository.save(session);
        }, ioBoundExecutorService);
        filterChain.doFilter(request, res);
    }

    private boolean validateOwnershipAndSetRequestContext(CachedBodyHttpServletRequest request, SessionEntity session,
                                      HttpServletResponse response) throws IOException {
        byte[] body = request.getCachedBody();
        if (body.length == 0) {
            return false;
        }
        JsonNode root = objectMapper.readTree(body);
        JsonNode operatorIdNode = root.get("operatorId");
        JsonNode storeIdNode = root.get("storeId");
        if (operatorIdNode == null || storeIdNode == null || session == null || session.getOperator() == null
                || session.getOperator().getStore() == null) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Missing authentication fields");
            return false;
        }
        String sessionOperatorId = session.getOperator().getId();
        String sessionStoreId = session.getOperator().getStore().getId();
        String sessionOperatorRole = session.getOperator().getRole();
        if (sessionOperatorId == null || sessionOperatorRole == null || sessionOperatorRole.isBlank() ||
                !sessionOperatorId.equals(operatorIdNode.asText())) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Operator is not valid");
            return false;
        }
        if (sessionStoreId == null || !sessionStoreId.equals(storeIdNode.asText())) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Store does not match session");
            return false;
        }
        requestContext.setOperatorId(sessionOperatorId);
        requestContext.setStoreId(sessionStoreId);
        requestContext.setOperatorRole(sessionOperatorRole);
        setSpringSecurityContextFromRequestContext();
        return true;
    }

    private void setSpringSecurityContextFromRequestContext() {
        if (requestContext.getOperatorRole() != null) {
            SimpleGrantedAuthority authority =
                    new SimpleGrantedAuthority("ROLE_" + requestContext.getOperatorRole());

            UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                    requestContext.getOperatorId(), // principal
                    null,                          // credentials
                    List.of(authority)             // authorities
            );

            SecurityContextHolder.getContext().setAuthentication(auth);
        }
    }

    private boolean isThirdPartyPath(String path) {
        return path.equals("/api/stripe/webhook/v1")
                || path.equals("/api/uber/webhook/v1")
                || path.equals("/api/doordash/webhook/v1");
    }

    private boolean isPublicPath(String path) {
        return path.equals("/api/store/registration-first-step/v1")
                || path.equals("/api/store/registration-second-step/v1")
                || path.equals("/api/store/registration-third-step/v1")
                || path.equals("/api/store/registration-fourth-step/v1")
                || path.equals("/api/store/query-info-by-dccove-store-name/v1")
                || path.equals("/api/order/add-online/v1")
                || path.equals("/api/order/query-status/v1")
                || path.equals("/api/order/query-info-by-id-and-by-dccove-store-name/v1")
                || path.equals("/api/order/add-schedule-delivery/v1")
                || path.equals("/api/discount/query-online-discount-info-by-code/v1")
                || path.equals("/api/operator/login/v1")
                || path.equals("/api/operator/send-forgotten-password-link/v1")
                || path.equals("/api/operator/modify-forgotten-password/v1")
                || path.equals("/api/operator/set-password/v1")
                || path.equals("/api/util/query-or-search-supported-countries/v1")
                || path.equals("/api/store/query-business-hours-in-upcoming-days/v1")
                || path.startsWith("/api/order/query-status-web-socket/v1")
                || path.equals("/api/review/query/v1")
                || path.equals("/api/review/add/v1")
                || path.equals("/api/review/modify/v1");
    }

    private String getClientIpAddress(HttpServletRequest request) {
        String xff = request.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            return xff.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }

    private Bucket createBucket() {
        Bandwidth limit = Bandwidth.builder()
                .capacity(RATE_LIMIT_CAPACITY)
                .refillGreedy(RATE_LIMIT_CAPACITY, RATE_LIMIT_DURATION)
                .build();
        return Bucket.builder()
                .addLimit(limit)
                .build();
    }

    private void rejectRequestForRateLimit(HttpServletResponse res) throws IOException {
        res.setStatus(SC_TOO_MANY_REQUESTS);
        res.setHeader("Retry-After", "1");
        res.setContentType("text/plain");
        res.getWriter().write("Too many requests");
    }
}