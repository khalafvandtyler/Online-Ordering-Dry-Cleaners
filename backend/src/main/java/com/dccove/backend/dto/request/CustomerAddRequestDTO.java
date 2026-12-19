package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class CustomerAddRequestDTO {

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotNull(message = "address is required")
    private BaseAddressRequestDTO address;

    @NotBlank(message = "phone is required")
    private String phone;

    @NotBlank(message = "email is required")
    private String email;
}
