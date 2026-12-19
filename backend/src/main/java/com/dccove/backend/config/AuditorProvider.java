package com.dccove.backend.config;

import com.dccove.backend.handler.RequestContext;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.data.domain.AuditorAware;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;

import java.util.Optional;


@Component("auditorProvider")
public class AuditorProvider implements AuditorAware<String> {

    private static final String PUBLIC_ENDPOINT = "PUBLIC_ENDPOINT";
    private final ObjectProvider<RequestContext> requestContextProvider;

    public AuditorProvider(ObjectProvider<RequestContext> requestContextProvider) {
        this.requestContextProvider = requestContextProvider;
    }

    @Override
    public Optional<String> getCurrentAuditor() {
        if (RequestContextHolder.getRequestAttributes() == null) {
            return Optional.of(PUBLIC_ENDPOINT);
        }
        RequestContext ctx = requestContextProvider.getObject();
        String id = ctx.getOperatorId();
        if (id == null || id.isBlank()) {
            return Optional.of(PUBLIC_ENDPOINT);
        }
        return Optional.of(id);
    }
}