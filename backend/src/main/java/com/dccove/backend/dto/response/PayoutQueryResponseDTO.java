package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@ToString(callSuper = true)
public class PayoutQueryResponseDTO {

    private BigDecimal amount;

    private String currency;

    private String status;

    private LocalDateTime initiatedAt;

    private String orderNumber;

}
