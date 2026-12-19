package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@ToString(callSuper = true)
public class DiscountAddRequestDTO extends BaseRequestDTO {

    @NotBlank(message = "Discount type is required (e.g. FIXED or PERCENTAGE)")
    private String type;

    @NotNull(message = "Amount is required")
    private BigDecimal amount;

    @NotBlank(message = "Usage limit is required")
    private String usageLimit;

    @NotNull(message = "Start date is required")
    private LocalDateTime startDate;

    @NotNull(message = "End date is required")
    private LocalDateTime endDate;
}
