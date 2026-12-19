package com.dccove.backend.dto.request;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class StoreBusinessHourAddRequestDTO {

    private String id;

    private String dayOfWeek;

    private String openTime;

    private String closeTime;

}
