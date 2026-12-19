package com.dccove.backend.dto.client.uber;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class UberDeliveryResponse {

    @JsonProperty("id")
    private String deliveryId;

    @JsonProperty("tracking_url")
    private String trackingUrl;

}
