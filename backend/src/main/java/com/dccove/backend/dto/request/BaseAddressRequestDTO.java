package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class BaseAddressRequestDTO {

    private String unit;

    private String buzzer;

    @NotBlank(message = "Street Address is required")
    private String streetAddress;

    @NotBlank(message = "city is required")
    private String city;

    @NotBlank(message = "State/province is required")
    private String state;

    @NotBlank(message = "country is required")
    private String country;

    @NotBlank(message = "postalCode is required")
    private String postalCode;

}
