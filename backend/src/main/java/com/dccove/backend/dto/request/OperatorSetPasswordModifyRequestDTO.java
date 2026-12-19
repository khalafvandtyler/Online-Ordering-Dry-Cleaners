package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class OperatorSetPasswordModifyRequestDTO {

    @NotBlank(message = "Password is required")
    private String password;

    @NotBlank(message = "Password change token is required")
    private String setPasswordToken;

}
