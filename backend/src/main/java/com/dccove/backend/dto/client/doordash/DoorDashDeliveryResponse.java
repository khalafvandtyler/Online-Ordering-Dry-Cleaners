package com.dccove.backend.dto.client.doordash;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class DoorDashDeliveryResponse {

    @JsonProperty("external_delivery_id")
    private String deliveryId;

    @JsonProperty("tracking_url")
    private String trackingUrl;
}
