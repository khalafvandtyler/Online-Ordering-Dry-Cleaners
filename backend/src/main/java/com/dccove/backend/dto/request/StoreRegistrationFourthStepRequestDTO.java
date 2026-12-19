package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;

@Getter
@Setter
@ToString
public class StoreRegistrationFourthStepRequestDTO {

    @NotBlank(message = "Registration session ID is required")
    private String registrationSessionId;

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotBlank(message = "Store phone is required")
    private String storePhone;

    @NotNull(message = "Tax rate is required")
    private BigDecimal taxRate;

    @NotBlank(message = "Store time zone is required")
    private String storeTimeZone;

    @NotBlank(message = "Password is required")
    private String password;
}
