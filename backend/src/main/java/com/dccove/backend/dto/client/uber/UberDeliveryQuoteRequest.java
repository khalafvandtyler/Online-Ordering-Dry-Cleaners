package com.dccove.backend.dto.client.uber;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class UberDeliveryQuoteRequest {

    @JsonProperty("pickup_address")
    private String pickupAddress;

    @JsonProperty("dropoff_address")
    private String dropOffAddress;

    @JsonProperty("pickup_ready_dt")
    private String pickupReadyAt;

    @JsonProperty("dropoff_ready_dt")
    private String dropOffReadyAt;

}

