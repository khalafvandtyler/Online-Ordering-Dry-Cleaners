package com.dccove.backend.dto.response;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class ReviewStatisticsQueryResponseDTO {

    private Long oneStarReviewCount;

    private Long twoStarReviewCount;

    private Long threeStarReviewCount;

    private Long fourStarReviewCount;

    private Long fiveStarReviewCount;

}
