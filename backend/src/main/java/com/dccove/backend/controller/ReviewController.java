package com.dccove.backend.controller;

import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.ReviewQueryPublicEndpointResponseDTO;
import com.dccove.backend.dto.response.ReviewQueryResponseDTO;
import com.dccove.backend.handler.ApiResponse;
import com.dccove.backend.handler.PagedApiResponse;
import com.dccove.backend.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping("/api/review/query/v1")
    public ApiResponse<ReviewQueryPublicEndpointResponseDTO> queryReview(@Valid @RequestBody BaseReviewRequestDTO baseReviewRequestDTO) throws Exception {
        return ApiResponse.ok(reviewService.queryReview(baseReviewRequestDTO));
    }

    @PostMapping("/api/review/add/v1")
    public ApiResponse<String> addReview(@Valid @RequestBody ReviewAddRequestDTO reviewAddRequestDTO) throws Exception {
        return ApiResponse.ok(reviewService.addReview(reviewAddRequestDTO));
    }

    @PostMapping("/api/review/modify/v1")
    public ApiResponse<Boolean> modifyReview(@Valid @RequestBody ReviewModifyRequestDTO reviewModifyRequestDTO) throws Exception {
        return ApiResponse.ok(reviewService.modifyReview(reviewModifyRequestDTO));
    }

    @PostMapping("/api/review/query-all-or-search/v1")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public PagedApiResponse<ReviewQueryResponseDTO> queryOrSearchReviews(@Valid @RequestBody ReviewQueryRequestDTO reviewQueryRequestDTO) throws Exception {
        return reviewService.queryOrSearchReviews(reviewQueryRequestDTO);
    }
}
