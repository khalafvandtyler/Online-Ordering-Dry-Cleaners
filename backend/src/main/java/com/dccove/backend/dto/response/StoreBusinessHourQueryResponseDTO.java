package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class StoreBusinessHourQueryResponseDTO {

    private String id;

    private String dayOfWeek;

    private String openTime;

    private String closeTime;

}
