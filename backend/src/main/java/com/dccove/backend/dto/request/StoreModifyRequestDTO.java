package com.dccove.backend.dto.request;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.util.List;

@Getter
@Setter
@ToString(callSuper = true)
public class StoreModifyRequestDTO extends BaseRequestDTO {

    private String name;

    @Size(max = 1000, message = "Description must be between 1 and 1000 characters")
    private String description;

    private BaseAddressRequestDTO address;

    private String phone;

    private String email;

    private String timeZone;

    private String locale;

    List<StoreBusinessHourAddRequestDTO> businessHours;

    private Boolean isAcceptingOrder;

    private String themeId;

    private String themePrimaryColor;

}
