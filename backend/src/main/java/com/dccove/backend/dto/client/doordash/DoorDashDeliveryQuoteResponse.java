package com.dccove.backend.dto.client.doordash;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class DoorDashDeliveryQuoteResponse {

    @JsonProperty("external_delivery_id")
    private String quoteId;

    @JsonProperty("fee")
    private Long cost;

    @JsonProperty("currency")
    private String currency;

    @JsonProperty("dropoff_time_estimated")
    private String dropOffETA;
}
