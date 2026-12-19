package com.dccove.backend.dto.client.uber;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class UberWebhookData {

    @JsonProperty("external_id")
    private String externalId;

    @JsonProperty("tracking_url")
    private String trackingUrl;

    @JsonProperty("courier_imminent")
    private Boolean courierImminent;

}
