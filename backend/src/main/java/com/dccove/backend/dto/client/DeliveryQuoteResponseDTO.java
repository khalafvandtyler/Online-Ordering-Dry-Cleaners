package com.dccove.backend.dto.client;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@ToString
public class DeliveryQuoteResponseDTO {

    private String providerName;

    private String quoteId;

    private BigDecimal cost;

    private String currency;

    private LocalDateTime expiresAt;

    private LocalDateTime dropOffETA;

}
