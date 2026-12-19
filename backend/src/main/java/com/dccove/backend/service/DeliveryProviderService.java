package com.dccove.backend.service;

import com.dccove.backend.dto.client.DeliveryQuoteRequestDTO;
import com.dccove.backend.dto.client.DeliveryQuoteResponseDTO;
import com.dccove.backend.dto.client.DeliveryRequestDTO;
import com.dccove.backend.dto.client.DeliveryResponseDTO;
import com.stripe.exception.StripeException;

import java.util.Map;

public interface DeliveryProviderService {

    String getProviderKey();

    int getPriority();

    String getAccountId();

    DeliveryQuoteResponseDTO getQuote(DeliveryQuoteRequestDTO request);

    DeliveryResponseDTO createDelivery(DeliveryRequestDTO request);

    void handleWebhook(String rawPayload, Map<String, String> headers);

}