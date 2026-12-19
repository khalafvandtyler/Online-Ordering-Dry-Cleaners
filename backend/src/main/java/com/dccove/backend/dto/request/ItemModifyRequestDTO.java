package com.dccove.backend.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;

@Getter
@Setter
@ToString(callSuper = true)
public class ItemModifyRequestDTO extends BaseRequestDTO {

    @NotBlank(message = "Item Id is required")
    private String id;

    private String name;

    private String category;

    @DecimalMin(value = "0.0", inclusive = false, message = "price must be greater than 0.0")
    @DecimalMax(value = "1000000000", message = "Price must be less than or equal to 1000000000")
    @Digits(integer = 10, fraction = 2, message = "Price must have at most 2 decimal places")
    private BigDecimal price;

    private String icon;

}
