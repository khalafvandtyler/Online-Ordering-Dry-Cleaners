package com.dccove.backend.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class ReviewAddRequestDTO extends BaseReviewRequestDTO {

    @NotNull(message = "Review rating is required")
    @Min(1)
    @Max(5)
    private Integer rating;
}
