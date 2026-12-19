package com.dccove.backend.service.impl;

import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.ReviewQueryPublicEndpointResponseDTO;
import com.dccove.backend.dto.response.ReviewQueryResponseDTO;
import com.dccove.backend.entity.OrderEntity;
import com.dccove.backend.entity.ReviewEntity;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.handler.PagedApiResponse;
import com.dccove.backend.mapper.ReviewMapper;
import com.dccove.backend.repository.ReviewRepository;
import com.dccove.backend.service.ReviewService;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import static com.dccove.backend.constant.AppConstants.UPDATED_TIME_DATABASE_ATTRIBUTE;

@Service
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final ReviewMapper reviewMapper;

    public ReviewServiceImpl(ReviewRepository reviewRepository,
                             ReviewMapper reviewMapper) {
        this.reviewRepository = reviewRepository;
        this.reviewMapper = reviewMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public ReviewQueryPublicEndpointResponseDTO queryReview(BaseReviewRequestDTO baseReviewRequestDTO) {
        return reviewMapper.toPublicEndpointDto(queryReviewEntityAndCheckExpiry(baseReviewRequestDTO));
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public String addReview(ReviewAddRequestDTO reviewAddRequestDTO) {
        ReviewEntity reviewEntity = queryReviewEntityAndCheckExpiry(reviewAddRequestDTO);
        reviewMapper.updateFromDto(reviewAddRequestDTO, reviewEntity);
        reviewRepository.save(reviewEntity);
        return reviewEntity.getId();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean modifyReview(ReviewModifyRequestDTO reviewModifyRequestDTO) {
        ReviewEntity reviewEntity = queryReviewEntityAndCheckExpiry(reviewModifyRequestDTO);
        reviewMapper.updateFromDto(reviewModifyRequestDTO, reviewEntity);
        reviewRepository.save(reviewEntity);
        return Boolean.TRUE;
    }

    @Override
    @Transactional(readOnly = true)
    public PagedApiResponse<ReviewQueryResponseDTO> queryOrSearchReviews(ReviewQueryRequestDTO reviewQueryRequestDTO) {
        Pageable pageable = PageRequest.of(reviewQueryRequestDTO.getPageNumber() - 1,
                reviewQueryRequestDTO.getPageSize(), Sort.by(Sort.Direction.DESC, UPDATED_TIME_DATABASE_ATTRIBUTE));
        Page<ReviewEntity> reviewPage;
        boolean isSearchingOrFiltering = (reviewQueryRequestDTO.getSearchTerm() != null &&
                !reviewQueryRequestDTO.getSearchTerm().isBlank()) || reviewQueryRequestDTO.getRating() != null;
        if (isSearchingOrFiltering) {
            reviewPage = reviewRepository.findAll(searchOrFilterReviewsByStoreId(reviewQueryRequestDTO), pageable);
        } else {
            reviewPage = reviewRepository.findAllByStoreIdAndRatingIsNotNull(reviewQueryRequestDTO.getStoreId(), pageable);
        }
        return PagedApiResponse.ok(reviewPage, reviewMapper::toDto);
    }

    private ReviewEntity queryReviewEntityAndCheckExpiry(BaseReviewRequestDTO baseReviewRequestDTO) {
        ReviewEntity reviewEntity = reviewRepository.findByReviewSessionIdAndStoreDccoveStoreName(
                baseReviewRequestDTO.getReviewSessionId(), baseReviewRequestDTO.getDccoveStoreName())
                .orElseThrow(() ->
                new ApiException(ExceptionErrorCode.ENTITY_NOT_FOUND.getCode(),
                        ExceptionErrorCode.ENTITY_NOT_FOUND.getMessage()));
        if (LocalDateTime.now(ZoneOffset.UTC).isAfter(reviewEntity.getExpiry())) {
            throw new ApiException(ExceptionErrorCode.REVIEW_SESSION_EXPIRED.getCode(),
                    ExceptionErrorCode.REVIEW_SESSION_EXPIRED.getMessage());
        }
        return reviewEntity;
    }

    private Specification<ReviewEntity> searchOrFilterReviewsByStoreId(ReviewQueryRequestDTO reviewQueryRequestDTO) {
        String searchTerm = reviewQueryRequestDTO.getSearchTerm();
        Integer rating = reviewQueryRequestDTO.getRating();
        return (root, query, cb) -> {
            Join<ReviewEntity, OrderEntity> order = root.join("order", JoinType.LEFT);
            List<Predicate> predicates = new ArrayList<>();
            if (searchTerm != null && !searchTerm.isBlank()) {
                String lower = searchTerm.toLowerCase(Locale.ROOT);
                Predicate orderNumber = cb.like(cb.lower(order.get("orderNumber")), lower + "%");
                Predicate comment = cb.like(cb.lower(root.get("comment")), "%" + lower + "%");
                predicates.add(cb.or(orderNumber, comment));
            }
            if (rating != null) {
                predicates.add(cb.equal(root.get("rating"), rating));
            } else {
                predicates.add(cb.isNotNull(root.get("rating")));
            }
            predicates.add(cb.equal(root.get("store").get("id"), reviewQueryRequestDTO.getStoreId()));
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
