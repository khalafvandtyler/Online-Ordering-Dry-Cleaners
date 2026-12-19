package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class BaseOperatorPasswordModifyRequestDTO {

    @NotBlank(message = "Email is required")
    private String email;
}
