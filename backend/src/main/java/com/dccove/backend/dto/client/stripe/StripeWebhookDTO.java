package com.dccove.backend.dto.client.stripe;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.Optional;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class StripeWebhookDTO {

    private StripeWebhookData data;

    public String getStripeAccountRegion() {
        return Optional.ofNullable(data)
                .map(StripeWebhookData::getObject)
                .map(StripeWebhookDataObject::getMetadata)
                .map(StripeWebhookDataObjectMetadata::getStripeAccountRegion)
                .orElse(null);
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class StripeWebhookData {
        private StripeWebhookDataObject object;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class StripeWebhookDataObject {
        private StripeWebhookDataObjectMetadata metadata;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class StripeWebhookDataObjectMetadata {
        @JsonProperty("stripe_account_region")
        private String stripeAccountRegion;
    }

}
