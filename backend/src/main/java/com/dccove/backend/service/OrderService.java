package com.dccove.backend.service;

import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.OrderQueryResponseDTO;
import com.dccove.backend.dto.response.OrderQueryStatusResponseDTO;
import com.dccove.backend.entity.OrderEntity;
import com.dccove.backend.handler.PagedApiResponse;
import com.stripe.exception.StripeException;

public interface OrderService {

    OrderQueryResponseDTO markOrderAsCompleted(OrderModifyMarkAsDoneRequestDTO orderModifyMarkAsDoneRequestDTO);

    PagedApiResponse<OrderQueryResponseDTO> queryOrSearchOrders(OrderQueryRequestDTO orderQueryRequestDTO);

    OrderQueryStatusResponseDTO queryOrderStatus(BasePublicEndpointRequestDTO basePublicEndpointRequestDTO);

    OrderEntity fetchOrderEntity(String orderId, String storeId);

    OrderQueryResponseDTO queryOrderByIdAndDccoveStoreName(BasePublicEndpointRequestDTO basePublicEndpointRequestDTO);

    Boolean addNote(OrderAddNoteRequestDTO orderAddNoteRequestDTO);

    Boolean cancelOrder(BaseOrderRequestDTO baseOrderRequestDTO);
}
