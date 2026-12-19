package com.dccove.backend.controller;

import com.dccove.backend.config.StripeClientFactory;
import com.dccove.backend.dto.client.stripe.StripeWebhookDTO;
import com.dccove.backend.dto.request.BaseRequestDTO;
import com.dccove.backend.dto.response.StripeConnectedAccountQueryResponseDTO;
import com.dccove.backend.handler.ApiResponse;
import com.dccove.backend.service.StripeService;
import com.dccove.backend.util.JsonUtil;
import com.nimbusds.jose.shaded.gson.JsonSyntaxException;
import com.stripe.exception.EventDataObjectDeserializationException;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.model.*;
import com.stripe.net.Webhook;
import com.stripe.model.Event;

import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@Slf4j
public class StripeController {

    private final StripeService stripeService;
    private final StripeClientFactory stripeClientFactory;

    public StripeController(StripeService stripeService,
                            StripeClientFactory stripeClientFactory) {
        this.stripeService = stripeService;
        this.stripeClientFactory = stripeClientFactory;
    }

    @PostMapping("/api/stripe/webhook/v1")
    public ResponseEntity<String> handleStripeWebhook(@RequestHeader("Stripe-Signature") String signatureHeader,
                                                      @RequestBody String payload) throws EventDataObjectDeserializationException {
        log.info("Received Stripe webhook");
        StripeWebhookDTO webhookDTO = JsonUtil.fromJson(payload, StripeWebhookDTO.class);
        if (webhookDTO == null) {
            return badRequest();
        }
        String region = webhookDTO.getStripeAccountRegion();
        if (region == null) {
            return badRequest();
        }
        String webhookSecret = stripeClientFactory.getWebhookSecret(region.toUpperCase());
        if (webhookSecret == null || webhookSecret.isBlank()) {
            return badRequest();
        }
        Event stripeEvent = constructStripeEvent(payload, signatureHeader, webhookSecret);
        if (stripeEvent == null) {
            return badRequest();
        }
        StripeObject stripeObject = stripeEvent.getDataObjectDeserializer()
                .deserializeUnsafe();
        if (stripeObject == null) {
            return badRequest();
        }
        stripeService.handlePaymentEvent(stripeEvent, stripeObject);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/api/stripe/query-stripe-connected-account-link/v1")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<StripeConnectedAccountQueryResponseDTO> queryStripeConnectedAccountLink(
            @Valid @RequestBody BaseRequestDTO baseRequestDTO) throws Exception {
        return ApiResponse.ok(stripeService.queryStripeConnectedAccountLink(baseRequestDTO));
    }

    private Event constructStripeEvent(String payload, String signatureHeader, String webhookSecret) {
        try {
            return Webhook.constructEvent(payload, signatureHeader, webhookSecret);
        } catch (SignatureVerificationException | JsonSyntaxException e) {
            log.warn("Invalid Stripe webhook signature", e);
            return null;
        }
    }

    private ResponseEntity<String> badRequest() {
        return ResponseEntity.badRequest().build();
    }

}
