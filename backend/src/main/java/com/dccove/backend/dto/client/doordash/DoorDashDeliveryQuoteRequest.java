package com.dccove.backend.dto.client.doordash;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class DoorDashDeliveryQuoteRequest {

    @JsonProperty("pickup_address")
    private String pickupAddress;

    @JsonProperty("dropoff_address")
    private String dropOffAddress;

    @JsonProperty("pickup_time")
    private String pickupReadyAt;

    @JsonProperty("dropoff_time")
    private String dropOffReadyAt;

    @JsonProperty("dropoff_phone_number")
    private String dropOffPhoneNumber;

    @JsonProperty("external_delivery_id")
    private String externalId;

}
