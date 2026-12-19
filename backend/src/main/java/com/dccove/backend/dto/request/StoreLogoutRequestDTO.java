package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;

@Getter
public class StoreLogoutRequestDTO extends BaseRequestDTO {

    @NotBlank(message = "Token is required")
    private String token;

}
