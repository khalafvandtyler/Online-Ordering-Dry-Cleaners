package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class AddressQueryResponseDTO {

    private String streetAddress;

    private String unit;

    private String buzzer;

    private String city;

    private String state;

    private String country;

    private String postalCode;
}
