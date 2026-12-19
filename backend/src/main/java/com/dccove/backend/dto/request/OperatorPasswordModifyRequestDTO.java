package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class OperatorPasswordModifyRequestDTO extends BaseRequestDTO {

    @NotBlank(message = "Old password is required")
    private String currentPassword;

    @NotBlank(message = "New password is required")
    private String password;

    private Boolean logoutAllDevices;

}
