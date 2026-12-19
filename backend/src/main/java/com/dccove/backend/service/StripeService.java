package com.dccove.backend.service;

import com.dccove.backend.dto.request.BaseRequestDTO;
import com.dccove.backend.dto.response.StripeConnectedAccountQueryResponseDTO;
import com.stripe.exception.StripeException;
import com.stripe.model.Event;
import com.stripe.model.StripeObject;

public interface StripeService {

    void handlePaymentEvent(Event stripeEvent, StripeObject stripeObject);

    StripeConnectedAccountQueryResponseDTO queryStripeConnectedAccountLink(BaseRequestDTO baseRequestDTO);
}
