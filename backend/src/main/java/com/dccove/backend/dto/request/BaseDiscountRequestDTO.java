package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class BaseDiscountRequestDTO extends BaseRequestDTO {

    @NotBlank(message = "Discount Id is required")
    private String id;
}
