package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class BaseRequestDTO {

    @NotBlank(message = "Store Id is required")
    private String storeId;

    @NotBlank(message = "Operator id is required")
    private String operatorId;

}
