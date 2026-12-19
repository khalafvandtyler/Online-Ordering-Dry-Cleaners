package com.dccove.backend.dto.client.uber;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.util.List;

@Getter
@Setter
@ToString
public class UberDeliveryRequest {

    @JsonProperty("pickup_name")
    private String pickupName;

    @JsonProperty("pickup_address")
    private String pickupAddress;

    @JsonProperty("pickup_phone_number")
    private String pickupPhoneNumber;

    @JsonProperty("dropoff_name")
    private String dropOffName;

    @JsonProperty("dropoff_address")
    private String dropOffAddress;

    @JsonProperty("dropoff_phone_number")
    private String dropOffPhoneNumber;

    @JsonProperty("manifest_items")
    private List<UberManifestItem> manifestItems;

    @JsonProperty("external_id")
    private String externalId;

    /**
     * Beginning of the window when an order must be picked up
     */
    @JsonProperty("pickup_ready_dt")
    private String pickupReadyAt;

    /**
     * Beginning of the window when an order must be dropped off
     */
    @JsonProperty("dropoff_ready_dt")
    private String dropOffReadyAt;

    @JsonProperty("quote_id")
    private String quoteId;

    @JsonProperty("pickup_notes")
    private String pickupNotes;

    @JsonProperty("dropoff_notes")
    private String dropOffNotes;

    @JsonProperty("undeliverable_action")
    private String undeliverableAction;

}
