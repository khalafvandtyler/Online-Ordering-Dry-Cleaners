package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@ToString(callSuper = true)
public class StoreBusinessHoursInUpcomingDaysQueryResponseDTO {

    // Date in YYYY-MM-DD format
    private String date;

    private List<StoreBusinessHourQueryResponseDTO> businessHours = new ArrayList<>();

}
