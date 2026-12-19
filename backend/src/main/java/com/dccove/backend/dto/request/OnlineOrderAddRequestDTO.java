package com.dccove.backend.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.time.LocalDateTime;

@Getter
@Setter
@ToString(callSuper = true)
public class OnlineOrderAddRequestDTO extends BaseOrderAddRequestDTO {

    /**
     * Pickup Scheduled Date. If users select immediate pickup, this would be null
     */
    private LocalDateTime pickupScheduledDate;

    @NotNull(message = "Number of laundry bags is required")
    @Min(value = 1, message = "Number of laundry bags must be at least 1")
    @Max(value = 5, message = "Number of laundry bags must not exceed 5")
    private Long pickupLaundryBagsCount;

    @NotBlank(message = "Size of laundry bags is required")
    private String pickupLaundryBagsSize;

}
