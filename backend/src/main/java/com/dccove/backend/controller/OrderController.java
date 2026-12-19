package com.dccove.backend.controller;

import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.OrderQueryResponseDTO;
import com.dccove.backend.dto.response.OrderQueryStatusResponseDTO;
import com.dccove.backend.handler.ApiResponse;
import com.dccove.backend.handler.PagedApiResponse;
import com.dccove.backend.service.OnlineOrderService;
import com.dccove.backend.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class OrderController {

    private final OrderService orderService;
    private final OnlineOrderService onlineOrderService;

    public OrderController(OrderService orderService,
                           OnlineOrderService onlineOrderService) {
        this.orderService = orderService;
        this.onlineOrderService = onlineOrderService;
    }

    @PostMapping("/api/order/add-online/v1")
    public ApiResponse<OrderQueryResponseDTO> addOnlineOrder(@Valid @RequestBody OnlineOrderAddRequestDTO onlineOrderAddRequestDTO)
            throws Exception {
        return ApiResponse.ok(onlineOrderService.addOnlineOrder(onlineOrderAddRequestDTO));
    }

    @PostMapping("/api/order/modify-mark-as-completed/v1")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'STAFF')")
    public ApiResponse<OrderQueryResponseDTO> markOrderAsCompleted(@Valid @RequestBody OrderModifyMarkAsDoneRequestDTO orderModifyMarkAsDoneRequestDTO)
            throws Exception {
        return ApiResponse.ok(orderService.markOrderAsCompleted(orderModifyMarkAsDoneRequestDTO));
    }

    @PostMapping("/api/order/query-status/v1")
    public ApiResponse<OrderQueryStatusResponseDTO> queryOrderStatus(@Valid @RequestBody BasePublicEndpointRequestDTO basePublicEndpointRequestDTO)
            throws Exception {
        return ApiResponse.ok(orderService.queryOrderStatus(basePublicEndpointRequestDTO));
    }

    @PostMapping("/api/order/query-info-by-id-and-by-dccove-store-name/v1")
    public ApiResponse<OrderQueryResponseDTO> queryOrderByIdAndDccoveStoreName(@Valid @RequestBody BasePublicEndpointRequestDTO basePublicEndpointRequestDTO)
            throws Exception {
        return ApiResponse.ok(orderService.queryOrderByIdAndDccoveStoreName(basePublicEndpointRequestDTO));
    }

    @PostMapping("/api/order/query-all-or-search/v1")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'STAFF')")
    public PagedApiResponse<OrderQueryResponseDTO> queryOrSearchOrders(@Valid @RequestBody OrderQueryRequestDTO orderQueryRequestDTO)
            throws Exception {
        return orderService.queryOrSearchOrders(orderQueryRequestDTO);
    }

    @PostMapping("/api/order/add-schedule-delivery/v1")
    public ApiResponse<OrderQueryResponseDTO> scheduleDelivery(@Valid @RequestBody OrderScheduleDeliveryAddRequestDTO orderScheduleDeliveryAddRequestDTO)
            throws Exception {
        return ApiResponse.ok(onlineOrderService.scheduleOnlineOrderDelivery(orderScheduleDeliveryAddRequestDTO));
    }

    @PostMapping("/api/order/add-note/v1")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'STAFF')")
    public ApiResponse<Boolean> addOrderNote(@Valid @RequestBody OrderAddNoteRequestDTO orderAddNoteRequestDTO)
            throws Exception {
        return ApiResponse.ok(orderService.addNote(orderAddNoteRequestDTO));
    }

    @PostMapping("/api/order/cancel/v1")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'STAFF')")
    public ApiResponse<Boolean> cancelOrder(@Valid @RequestBody BaseOrderRequestDTO baseOrderRequestDTO)
            throws Exception {
        return ApiResponse.ok(orderService.cancelOrder(baseOrderRequestDTO));
    }

}
