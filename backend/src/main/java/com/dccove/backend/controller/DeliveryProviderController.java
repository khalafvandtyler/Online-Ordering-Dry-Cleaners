package com.dccove.backend.controller;

import com.dccove.backend.constant.DeliveryProviderEnum;
import com.dccove.backend.service.DeliveryService;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@Slf4j
public class DeliveryProviderController {

    private final DeliveryService deliveryService;

    public DeliveryProviderController(DeliveryService deliveryService) {
        this.deliveryService = deliveryService;
    }

    @PostMapping("/api/uber/webhook/v1")
    public ResponseEntity<String> uberWebhook(@RequestBody String rawPayload,
                                              @RequestHeader Map<String, String> headers) throws Exception {
        log.info("Uber Webhook Received: payload={}", rawPayload);
        deliveryService.handleWebhook(DeliveryProviderEnum.UBER.name(), rawPayload, headers);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/api/doordash/webhook/v1")
    public ResponseEntity<String> doorDashWebhook(@RequestBody String rawPayload,
                                              @RequestHeader Map<String, String> headers) throws Exception {
        log.info("Doordash Webhook Received: payload={}, headers={}", rawPayload, headers);
        deliveryService.handleWebhook(DeliveryProviderEnum.DOORDASH.name(), rawPayload, headers);
        return ResponseEntity.ok().build();
    }
}
