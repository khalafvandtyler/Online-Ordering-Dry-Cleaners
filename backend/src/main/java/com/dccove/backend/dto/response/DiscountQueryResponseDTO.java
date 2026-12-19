package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@ToString(callSuper = true)
public class DiscountQueryResponseDTO extends BaseResponseDTO {

    private String code;

    private String type;

    private BigDecimal amount;

    private String usageLimit;

    private LocalDateTime startDate;

    private LocalDateTime endDate;

    private Boolean isUpcoming;

    private Boolean isUsed;

    private Boolean isExpired;
}
