package com.dccove.backend.constant;

import lombok.Getter;

@Getter
public enum UberStatusEnum {
    PENDING,
    PICKUP,
    PICKUP_COMPLETE,
    DROPOFF,
    DELIVERED,
    CANCELED,
    RETURNED
}
