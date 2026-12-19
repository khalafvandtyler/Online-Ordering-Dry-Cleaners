package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class OperatorLoginResponseDTO {

    private String token;

    private String storeId;

    private String operatorId;

    private String role;

    private String firstName;

    private String lastName;

    private String storeCountry;

    private String storeCountryNameCode;

    private String storeRegionCode;

    private String storeCurrency;

    private String storeLocale;

    private String operatorLocale;

}
