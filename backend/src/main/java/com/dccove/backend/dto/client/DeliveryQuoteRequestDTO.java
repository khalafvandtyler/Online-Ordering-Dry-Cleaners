package com.dccove.backend.dto.client;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class DeliveryQuoteRequestDTO {

    @NotBlank(message = "Region code is required")
    private String regionCode;

    @NotNull(message = "Pickup address is required")
    private BaseDeliveryAddressRequestDTO pickupAddress;

    @NotNull(message = "Drop off address is required")
    private BaseDeliveryAddressRequestDTO dropOffAddress;

    private String pickupReadyAt;

    private String dropOffReadyAt;
}
