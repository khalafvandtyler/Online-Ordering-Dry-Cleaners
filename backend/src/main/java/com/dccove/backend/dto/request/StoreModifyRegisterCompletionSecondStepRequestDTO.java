package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.util.List;

@Getter
@Setter
@ToString(callSuper = true)
public class StoreModifyRegisterCompletionSecondStepRequestDTO extends BaseRequestDTO {

    @NotNull(message = "businessHours is required")
    @NotEmpty(message = "businessHours is required")
    List<StoreBusinessHourAddRequestDTO> businessHours;
}
