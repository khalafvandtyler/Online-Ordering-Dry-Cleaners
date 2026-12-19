package com.dccove.backend.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class ReviewModifyRequestDTO extends BaseReviewRequestDTO {

    @Min(1)
    @Max(5)
    private Integer rating;

}
