package com.dccove.backend.repository;

import com.dccove.backend.entity.WebsiteVisitEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface WebsiteVisitRepository extends JpaRepository<WebsiteVisitEntity, String> {

    boolean existsByVisitorIpAddressAndStoreIdAndCreatedTimeAfter(String visitorIpAddress, String storeId, LocalDateTime createdTime);

    Long countByStoreId(String storeId);

    @Query("""
        SELECT COUNT(w)
        FROM WebsiteVisitEntity w
        WHERE w.store.id = :storeId
          AND w.createdTime >= :thirtyDaysAgo
    """)
    Long countWebsiteViewsInLastThirtyDays(String storeId, LocalDateTime thirtyDaysAgo);

    @Query(value = """
        SELECT
            EXTRACT(YEAR FROM (w.created_time AT TIME ZONE 'UTC' AT TIME ZONE :timezone)) AS year,
            COUNT(*) AS count
        FROM dccove_backend_website_visit w
        WHERE w.created_time BETWEEN :start AND :end
          AND w.store_id = :storeId
          AND w.is_deleted = false
        GROUP BY year
        ORDER BY year
    """, nativeQuery = true)
    List<Object[]> countWebsiteViewsGroupedByYear(
            LocalDateTime start,
            LocalDateTime end,
            String storeId,
            String timezone
    );

    @Query(value = """
        SELECT
            EXTRACT(YEAR FROM (w.created_time AT TIME ZONE 'UTC' AT TIME ZONE :timezone)) AS year,
            EXTRACT(MONTH FROM (w.created_time AT TIME ZONE 'UTC' AT TIME ZONE :timezone)) AS month,
            COUNT(*) AS count
        FROM dccove_backend_website_visit w
        WHERE w.created_time BETWEEN :start AND :end
          AND w.store_id = :storeId
          AND w.is_deleted = false
        GROUP BY year, month
        ORDER BY year, month
    """, nativeQuery = true)
    List<Object[]> countWebsiteViewsGroupedByYearMonth(
            LocalDateTime start,
            LocalDateTime end,
            String storeId,
            String timezone
    );

    @Query(value = """
        SELECT
            EXTRACT(YEAR FROM (w.created_time AT TIME ZONE 'UTC' AT TIME ZONE :timezone)) AS year,
            EXTRACT(MONTH FROM (w.created_time AT TIME ZONE 'UTC' AT TIME ZONE :timezone)) AS month,
            EXTRACT(DAY FROM (w.created_time AT TIME ZONE 'UTC' AT TIME ZONE :timezone)) AS day,
            COUNT(*) AS count
        FROM dccove_backend_website_visit w
        WHERE w.created_time BETWEEN :start AND :end
          AND w.store_id = :storeId
          AND w.is_deleted = false
        GROUP BY year, month, day
        ORDER BY year, month, day
    """, nativeQuery = true)
    List<Object[]> countWebsiteViewsGroupedByYearMonthDay(
            LocalDateTime start,
            LocalDateTime end,
            String storeId,
            String timezone
    );

    @Query(value = """
        SELECT COUNT(DISTINCT DATE_TRUNC(
            'month',
            (w.created_time AT TIME ZONE 'UTC') AT TIME ZONE :storeTimeZone
        ))
        FROM dccove_backend_website_visit w
        WHERE w.store_id = :storeId
          AND w.visitor_ip_address IS NOT NULL
          AND w.is_deleted = false
    """, nativeQuery = true)
    Long countActiveMonthsWithWebsiteVisits(String storeId, String storeTimeZone);

}
