package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class CustomerOrderCountQueryResponseDTO {

    private Long firstTimeOrder;

    private Long secondTimeOrder;

    private Long thirdTimeOrder;

    private Long fourthTimeOrder;

    private Long fifthPlusOrder;

}
