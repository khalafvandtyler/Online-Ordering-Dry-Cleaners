package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.util.List;

@Getter
@Setter
@ToString
public class StoreSchedulePickupQueryResponseDTO {

    private Boolean canScheduleImmediately;

    private List<StoreBusinessHoursInUpcomingDaysQueryResponseDTO> businessHoursInUpcomingDays;
}
