package com.dccove.backend.dto.client.uber;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class UberWebhookDTO {

    private String kind;

    @JsonProperty("customer_id")
    private String accountId;

    @JsonProperty("delivery_id")
    private String deliveryId;

    private String status;

    @JsonProperty("data")
    private UberWebhookData uberWebhookData;

    // Convenience getters so callers don't care about nesting
    public String getExternalId() {
        return uberWebhookData != null ? uberWebhookData.getExternalId() : null;
    }

    public String getTrackingUrl() {
        return uberWebhookData != null ? uberWebhookData.getTrackingUrl() : null;
    }

    public Boolean getCourierImminent() {
        return uberWebhookData != null ? uberWebhookData.getCourierImminent() : null;
    }

}
