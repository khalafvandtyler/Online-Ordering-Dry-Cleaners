package com.dccove.backend.constant;

import lombok.Getter;

@Getter
public enum TransferStatusEnum {
    UPCOMING,
    SENT,
    REVERSED,
    PARTIALLY_REVERSED
}
