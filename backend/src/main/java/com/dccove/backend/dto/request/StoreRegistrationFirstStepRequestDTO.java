package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class StoreRegistrationFirstStepRequestDTO {

    @NotBlank(message = "Country is required")
    private String country;

    @NotBlank(message = "Locale is required")
    private String locale;

    @NotBlank(message = "Store name is required")
    private String storeName;

    @NotBlank(message = "Email is required")
    private String email;

}
