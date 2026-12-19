package com.dccove.backend.dto.client.doordash;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class DoorDashDeliveryRequest {

    @JsonProperty("pickup_business_name")
    private String pickupName;

    @JsonProperty("pickup_address")
    private String pickupAddress;

    @JsonProperty("pickup_phone_number")
    private String pickupPhoneNumber;

    @JsonProperty("dropoff_business_name")
    private String dropOffName;

    @JsonProperty("dropoff_address")
    private String dropOffAddress;

    @JsonProperty("dropoff_phone_number")
    private String dropOffPhoneNumber;

    @JsonProperty("external_delivery_id")
    private String externalId;

    /**
     * Beginning of the window when an order must be picked up
     */
    @JsonProperty("pickup_time")
    private String pickupReadyAt;

    /**
     * Beginning of the window when an order must be dropped off
     */
    @JsonProperty("dropoff_time")
    private String dropOffReadyAt;

    @JsonProperty("pickup_instructions")
    private String pickupNotes;

    @JsonProperty("dropoff_instructions")
    private String dropOffNotes;

    @JsonProperty("action_if_undeliverable")
    private String undeliverableAction;

}
