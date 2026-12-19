package com.dccove.backend.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class OrderModifyMarkAsDoneRequestDTO extends BaseOrderRequestDTO {

    @Min(value = 1, message = "Number of laundry bags must be at least 1")
    @Max(value = 5, message = "Number of laundry bags must not exceed 5")
    @NotNull(message = "Number of laundry bags is required")
    private Long deliveryLaundryBagsCount;

    @NotBlank(message = "Size of laundry bags is required")
    private String deliveryLaundryBagsSize;
}
