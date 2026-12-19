package com.dccove.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
@AllArgsConstructor
public class SupportedCountriesResponseDTO {

    private String name;

    private String countryCode;

    private String regionCode;

    private String currency;

    private String phoneCode;
}
