package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@ToString(callSuper = true)
public class OrderQueryResponseDTO extends BaseResponseDTO {

    private String orderNumber;

    private BigDecimal totalPrice;

    private BigDecimal storePayout;

    private BigDecimal pickupAndDeliveryFees;

    private BigDecimal tax;

    private String currency;

    private String status;

    private String stripeClientSecret;

    private LocalDateTime createdTime;

    private LocalDateTime deliveredToStore;

    private LocalDateTime completedAtStore;

    private String pickupTrackingUrl;

    private String deliveryTrackingUrl;

    private OrderItemsWithCategoriesQueryResponseDTO orderItems;

    private List<OrderDiscountQueryResponseDTO> orderDiscounts;

    private List<OrderNoteQueryResponseDTO> notes;

    private BaseStoreQueryResponseDTO store;

    private CustomerQueryResponseDTO customer;

    private LocalDateTime pickupScheduledDateTime;

    private LocalDateTime deliveryScheduledDateTime;

    private String cancelledByOperator;

    private String noteFromCustomer;

}
