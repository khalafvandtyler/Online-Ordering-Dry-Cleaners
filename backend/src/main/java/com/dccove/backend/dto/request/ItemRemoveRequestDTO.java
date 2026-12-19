package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class ItemRemoveRequestDTO extends BaseRequestDTO {

    @NotBlank(message = "Item Id is required")
    private String id;
}
