package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.time.LocalDateTime;

@Getter
@Setter
@ToString(callSuper = true)
public class OrderQueryStatusResponseDTO extends BaseResponseDTO {

    private String status;

    private String orderNumber;

    private String pickupTrackingUrl;

    private String deliveryTrackingUrl;

    private LocalDateTime pickupScheduledDateTime;

    private LocalDateTime deliveryScheduledDateTime;

    private BaseStoreQueryResponseDTO store;

}
