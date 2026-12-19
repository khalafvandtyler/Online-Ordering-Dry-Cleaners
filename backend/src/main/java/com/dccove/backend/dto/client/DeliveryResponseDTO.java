package com.dccove.backend.dto.client;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class DeliveryResponseDTO {

    private String providerName;

    private String deliveryId;

    private String trackingUrl;

}
