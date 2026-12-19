package com.dccove.backend.dto.client;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class BaseDeliveryAddressRequestDTO {

    @NotBlank(message = "Street Address is required")
    private String streetAddress;

    private String unit;

    @NotBlank(message = "city is required")
    private String city;

    @NotBlank(message = "State is required")
    private String state;

    @NotBlank(message = "country is required")
    private String country;

    @NotBlank(message = "postalCode is required")
    private String postalCode;

}
