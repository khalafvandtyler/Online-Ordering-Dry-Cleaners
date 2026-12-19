package com.dccove.backend.dto.request;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.time.LocalDateTime;

@Getter
@Setter
@ToString(callSuper = true)
public class OrderScheduleDeliveryAddRequestDTO extends BasePublicEndpointRequestDTO {

    /**
     * Delivery Scheduled Date. If users select immediate delivery, this would be null
     */
    private LocalDateTime deliveryScheduledDate;
}
