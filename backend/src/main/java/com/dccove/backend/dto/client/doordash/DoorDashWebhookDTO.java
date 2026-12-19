package com.dccove.backend.dto.client.doordash;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class DoorDashWebhookDTO {

    // This contains the order and the developer id formatted as PICKUP/DELIVERY_<order_id>_ACCOUNT_ID:<developer_id>
    @JsonProperty("external_delivery_id")
    private String externalDeliveryId;

    @JsonProperty("event_name")
    private String status;
}
