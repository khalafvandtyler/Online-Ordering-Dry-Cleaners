package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class StoreRegistrationThirdStepRequestDTO {

    @NotBlank(message = "Registration session ID is required")
    private String registrationSessionId;

    private BaseAddressRequestDTO address;

}
