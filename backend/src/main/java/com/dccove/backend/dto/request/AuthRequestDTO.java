package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AuthRequestDTO {

    @NotBlank(message = "email is required")
    @Size(max = 255, message = "Max 255 characters")
    private String email;

    @NotBlank(message = "password is required")
    private String password;
}
