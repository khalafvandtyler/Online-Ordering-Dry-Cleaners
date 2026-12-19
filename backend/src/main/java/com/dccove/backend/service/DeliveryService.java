package com.dccove.backend.service;

import com.dccove.backend.dto.client.DeliveryQuoteRequestDTO;
import com.dccove.backend.dto.client.DeliveryQuoteResponseDTO;
import com.dccove.backend.dto.client.DeliveryRequestDTO;
import com.dccove.backend.dto.client.DeliveryResponseDTO;
import com.stripe.exception.StripeException;

import java.io.IOException;
import java.util.Map;

public interface DeliveryService {

    DeliveryQuoteResponseDTO getQuote(DeliveryQuoteRequestDTO deliveryQuoteRequestDTO);

    DeliveryResponseDTO createDelivery(DeliveryRequestDTO deliveryRequestDTO);

    void handleWebhook(String deliveryProviderName, String rawPayload, Map<String, String> headers) throws IOException;

}
