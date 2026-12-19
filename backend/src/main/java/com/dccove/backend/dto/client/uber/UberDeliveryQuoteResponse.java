package com.dccove.backend.dto.client.uber;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class UberDeliveryQuoteResponse {

    @JsonProperty("id")
    private String quoteId;

    @JsonProperty("fee")
    private Long cost;

    @JsonProperty("currency_type")
    private String currency;

    @JsonProperty("expires")
    private String expiresAt;

    @JsonProperty("dropoff_eta")
    private String dropOffETA;

}

