package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class DiscountQueryByCodeRequestDTO extends BaseStoreRequestDTO {

    @NotBlank(message = "Discount code is required")
    private String code;
}
