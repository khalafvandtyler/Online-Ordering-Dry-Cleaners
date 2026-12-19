package com.dccove.backend.service;

import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.ReviewQueryPublicEndpointResponseDTO;
import com.dccove.backend.dto.response.ReviewQueryResponseDTO;
import com.dccove.backend.handler.PagedApiResponse;

import java.util.List;

public interface ReviewService {

    ReviewQueryPublicEndpointResponseDTO queryReview(BaseReviewRequestDTO baseReviewRequestDTO);

    String addReview(ReviewAddRequestDTO reviewAddRequestDTO);

    Boolean modifyReview(ReviewModifyRequestDTO reviewModifyRequestDTO);

    PagedApiResponse<ReviewQueryResponseDTO> queryOrSearchReviews(ReviewQueryRequestDTO reviewQueryRequestDTO);
}
