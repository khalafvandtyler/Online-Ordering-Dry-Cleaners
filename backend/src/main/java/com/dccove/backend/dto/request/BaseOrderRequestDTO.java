package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class BaseOrderRequestDTO extends BaseRequestDTO {

    @NotBlank(message = "Order Id is required")
    private String orderId;
}
