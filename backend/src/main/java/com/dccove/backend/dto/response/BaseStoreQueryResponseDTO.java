package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;

@Getter
@Setter
@ToString(callSuper = true)
public class BaseStoreQueryResponseDTO extends BaseResponseDTO {

    private String name;

    private String phone;

    private String email;

    private AddressQueryResponseDTO address;

    private String timeZone;

    private String locale;

    private String themeId;

    private String themePrimaryColor;

    private String themeFontFamily;

    private BigDecimal taxRate;

}
