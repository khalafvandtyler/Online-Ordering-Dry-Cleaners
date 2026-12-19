package com.dccove.backend.repository;

import com.dccove.backend.dto.response.ReviewStatisticsQueryResponseDTO;
import com.dccove.backend.entity.ReviewEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<ReviewEntity, String>, JpaSpecificationExecutor<ReviewEntity> {

    Optional<ReviewEntity> findByOrderIdAndStoreId(String orderId, String storeId);

    Page<ReviewEntity> findAllByStoreIdAndRatingIsNotNull(String storeId, Pageable pageable);

    Optional<ReviewEntity> findByReviewSessionIdAndStoreDccoveStoreName(String reviewSessionId, String dccoveStoreName);

    @Query("""
        SELECT AVG(r.rating)
        FROM ReviewEntity r
        WHERE r.store.id = :storeId
          AND r.rating IS NOT NULL
    """)
    Double calculateAverageReviewByStoreId(String storeId);

    @Query("""
        SELECT AVG(r.rating)
        FROM ReviewEntity r
        WHERE r.store.id = :storeId
          AND r.rating IS NOT NULL
          AND r.createdTime >= :thirtyDaysAgo
    """)
    Double calculateAverageReviewInLastThirtyDays(String storeId, LocalDateTime thirtyDaysAgo);

    @Query("""
        SELECT new com.dccove.backend.dto.response.ReviewStatisticsQueryResponseDTO(
            COALESCE(SUM(CASE WHEN r.rating = 1 THEN 1 ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN r.rating = 2 THEN 1 ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN r.rating = 3 THEN 1 ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN r.rating = 4 THEN 1 ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN r.rating = 5 THEN 1 ELSE 0 END), 0)
        )
        FROM ReviewEntity r
        WHERE r.store.id = :storeId
    """)
    ReviewStatisticsQueryResponseDTO queryReviewStatistics(String storeId);

}
