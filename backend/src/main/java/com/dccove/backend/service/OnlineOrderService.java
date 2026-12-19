package com.dccove.backend.service;

import com.dccove.backend.dto.request.OnlineOrderAddRequestDTO;
import com.dccove.backend.dto.request.OrderScheduleDeliveryAddRequestDTO;
import com.dccove.backend.dto.response.OrderQueryResponseDTO;
import com.stripe.exception.StripeException;

import java.util.concurrent.ExecutionException;

public interface OnlineOrderService {

    OrderQueryResponseDTO addOnlineOrder(OnlineOrderAddRequestDTO onlineOrderAddRequestDTO) throws ExecutionException, InterruptedException;

    OrderQueryResponseDTO scheduleOnlineOrderDelivery(OrderScheduleDeliveryAddRequestDTO orderScheduleDeliveryAddRequestDTO);
}
