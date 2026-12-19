package com.dccove.backend.dto.request;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@ToString(callSuper = true)
public class DiscountModifyRequestDTO extends BaseDiscountRequestDTO {

    private String type;

    private BigDecimal amount;

    private LocalDateTime startDate;

    private LocalDateTime endDate;
}
