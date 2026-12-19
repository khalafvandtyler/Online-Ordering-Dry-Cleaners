package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class StoreQueryByDccoveStoreNameRequestDTO {

    @NotBlank(message = "DC Cove store name is required")
    private String dccoveStoreName;
}
