package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@ToString(callSuper = true)
public class BaseOrderAddRequestDTO extends BaseStoreRequestDTO {

    @NotEmpty(message = "Items are required")
    private List<OrderItemAddRequestDTO> items;

    @NotNull(message = "Customer is required")
    private CustomerAddRequestDTO customer;

    @NotBlank(message = "Currency is required")
    private String currency;

    @NotNull(message = "Total price is required")
    private BigDecimal totalPrice;

    private List<String> discountIds;

    private String noteFromCustomer;

}
