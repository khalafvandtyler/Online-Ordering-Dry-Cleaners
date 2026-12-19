package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class ReviewQueryResponseDTO extends BaseResponseDTO {

    private Integer rating;

    private String comment;

    private String orderNumber;

    private String updatedTime;

}
