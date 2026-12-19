package com.dccove.backend.repository;

import com.dccove.backend.dto.response.OngoingOrdersItemsSummaryResponseDTO;
import com.dccove.backend.entity.OrderEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<OrderEntity, String>, JpaSpecificationExecutor<OrderEntity> {

    OrderEntity findByIdAndStoreId(String orderId, String storeId);

    OrderEntity findByIdAndStoreDccoveStoreName(String orderId, String dccoveStoreName);

    Page<OrderEntity> findAllByStoreIdAndOrderNumberIsNotNull(String storeId, Pageable pageable);

    Page<OrderEntity> findAllByStoreIdAndOrderNumberIsNotNullAndCompletedAtStoreIsNotNull(String storeId, Pageable pageable);

    Long countByStoreIdAndCompletedAtStoreIsNotNull(String storeId);

    @Query("""
        SELECT o
        FROM OrderEntity o
        WHERE o.orderNumber IS NOT NULL
          AND o.completedAtStore IS NOT NULL
          AND o.transferId IS NULL
    """)
    List<OrderEntity> findOrdersWithIncompleteTransfers();

    @Query("""
        SELECT COUNT(o)
        FROM OrderEntity o
        WHERE o.store.id = :storeId
          AND o.completedAtStore IS NOT NULL
          AND o.createdTime >= :thirtyDaysAgo
    """)
    Long countOrdersInLastThirtyDays(String storeId, LocalDateTime thirtyDaysAgo);

    @Query(value = """
        SELECT COUNT(DISTINCT DATE_TRUNC(
            'month',
            (o.created_time AT TIME ZONE 'UTC') AT TIME ZONE :storeTimeZone
        ))
        FROM dccove_backend_order o
        WHERE o.store_id = :storeId
          AND o.completed_at_store IS NOT NULL
          AND o.is_deleted = false
    """, nativeQuery = true)
    Long countActiveMonthsWithOrders(String storeId, String storeTimeZone);

    @Query("""
        SELECT SUM(o.storePayout)
        FROM OrderEntity o
        WHERE o.store.id = :storeId
          AND o.completedAtStore IS NOT NULL
    """)
    BigDecimal sumStorePayoutByStoreId(String storeId);

    @Query("""
        SELECT COALESCE(SUM(o.storePayout), 0)
        FROM OrderEntity o
        WHERE o.store.id = :storeId
          AND o.completedAtStore IS NOT NULL
          AND o.createdTime >= :thirtyDaysAgo
    """)
    BigDecimal sumStorePayoutInLastThirtyDays(String storeId, LocalDateTime thirtyDaysAgo);

    @Query("""
        SELECT COUNT(DISTINCT o.customer.email)
        FROM OrderEntity o
        WHERE o.store.id = :storeId
          AND o.completedAtStore IS NOT NULL
    """)
    Long countDistinctCustomersByStoreId(String storeId);

    @Query("""
        SELECT COUNT(DISTINCT o.customer.email)
        FROM OrderEntity o
        WHERE o.store.id = :storeId
          AND o.completedAtStore IS NOT NULL
          AND o.createdTime >= :thirtyDaysAgo
    """)
    Long countDistinctCustomersInLastThirtyDays(String storeId, LocalDateTime thirtyDaysAgo);

    @Query("""
        SELECT new com.dccove.backend.dto.response.OngoingOrdersItemsSummaryResponseDTO(
            COALESCE(SUM(CASE WHEN oi.category = 'DRY_CLEANING' THEN oi.quantity ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN oi.category = 'WASH_AND_FOLD' THEN oi.quantity ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN oi.category = 'HOUSEHOLD' THEN oi.quantity ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN oi.category = 'IRONING' THEN oi.quantity ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN oi.category = 'ALTERATIONS' THEN oi.quantity ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN oi.category = 'OTHERS' THEN oi.quantity ELSE 0 END), 0)
        )
        FROM OrderEntity o
        JOIN o.orderItems oi
        WHERE o.store.id = :storeId
        AND o.deliveredToStore IS NOT NULL
        AND o.completedAtStore IS NULL
        AND o.status <> 'CANCELLED_BY_STORE'
    """)
    OngoingOrdersItemsSummaryResponseDTO getOrdersSummary(String storeId);

    @Query("""
        SELECT new com.dccove.backend.dto.response.OngoingOrdersItemsSummaryResponseDTO(
            COALESCE(SUM(CASE WHEN oi.category = 'DRY_CLEANING' THEN oi.quantity ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN oi.category = 'WASH_AND_FOLD' THEN oi.quantity ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN oi.category = 'HOUSEHOLD' THEN oi.quantity ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN oi.category = 'IRONING' THEN oi.quantity ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN oi.category = 'ALTERATIONS' THEN oi.quantity ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN oi.category = 'OTHERS' THEN oi.quantity ELSE 0 END), 0)
        )
        FROM OrderEntity o
        JOIN o.orderItems oi
        WHERE o.store.id = :storeId
          AND o.deliveredToStore IS NOT NULL
          AND o.completedAtStore IS NULL
          AND o.deliveredToStore < :thresholdTime
          AND o.status <> 'CANCELLED_BY_STORE'
    """)
    OngoingOrdersItemsSummaryResponseDTO getOrdersSummaryOlderThan(String storeId, LocalDateTime thresholdTime);

    @Query(value = """
        SELECT
            EXTRACT(YEAR FROM (o.created_time AT TIME ZONE 'UTC' AT TIME ZONE :timezone)) AS year,
            COUNT(*) AS count
        FROM dccove_backend_order o
        WHERE o.created_time BETWEEN :start AND :end
          AND o.completed_at_store IS NOT NULL
          AND o.store_id = :storeId
          AND o.is_deleted = false
        GROUP BY year
        ORDER BY year
    """, nativeQuery = true)
    List<Object[]> countOrdersGroupedByYear(LocalDateTime start, LocalDateTime end, String storeId, String timezone);

    @Query(value = """
        SELECT
            EXTRACT(YEAR FROM (o.created_time AT TIME ZONE 'UTC' AT TIME ZONE :timezone)) AS year,
            EXTRACT(MONTH FROM (o.created_time AT TIME ZONE 'UTC' AT TIME ZONE :timezone)) AS month,
            COUNT(*) AS count
        FROM dccove_backend_order o
        WHERE o.created_time BETWEEN :start AND :end
          AND o.completed_at_store IS NOT NULL
          AND o.store_id = :storeId
          AND o.is_deleted = false
        GROUP BY year, month
        ORDER BY year, month
    """, nativeQuery = true)
    List<Object[]> countOrdersGroupedByYearMonth(LocalDateTime start, LocalDateTime end, String storeId, String timezone);

    @Query(value = """
        SELECT
            EXTRACT(YEAR FROM (o.created_time AT TIME ZONE 'UTC' AT TIME ZONE :timezone)) AS year,
            EXTRACT(MONTH FROM (o.created_time AT TIME ZONE 'UTC' AT TIME ZONE :timezone)) AS month,
            EXTRACT(DAY FROM (o.created_time AT TIME ZONE 'UTC' AT TIME ZONE :timezone)) AS day,
            COUNT(*) AS count
        FROM dccove_backend_order o
        WHERE o.created_time BETWEEN :start AND :end
          AND o.completed_at_store IS NOT NULL
          AND o.store_id = :storeId
          AND o.is_deleted = false
        GROUP BY year, month, day
        ORDER BY year, month, day
    """, nativeQuery = true)
    List<Object[]> countOrdersGroupedByYearMonthDay(LocalDateTime start, LocalDateTime end, String storeId, String timezone);

    @Query(value = """
        SELECT
            EXTRACT(YEAR FROM (o.created_time AT TIME ZONE 'UTC' AT TIME ZONE :timezone)) AS year,
            COALESCE(SUM(o.store_payout), 0) AS income
        FROM dccove_backend_order o
        WHERE o.created_time BETWEEN :start AND :end
          AND o.completed_at_store IS NOT NULL
          AND o.store_id = :storeId
          AND o.is_deleted = false
        GROUP BY year
        ORDER BY year
    """, nativeQuery = true)
    List<Object[]> calculateStoreTotalIncomeGroupedByYear(LocalDateTime start, LocalDateTime end, String storeId, String timezone);

    @Query(value = """
        SELECT
            EXTRACT(YEAR FROM (o.created_time AT TIME ZONE 'UTC' AT TIME ZONE :timezone)) AS year,
            EXTRACT(MONTH FROM (o.created_time AT TIME ZONE 'UTC' AT TIME ZONE :timezone)) AS month,
            COALESCE(SUM(o.store_payout), 0) AS income
        FROM dccove_backend_order o
        WHERE o.created_time BETWEEN :start AND :end
          AND o.completed_at_store IS NOT NULL
          AND o.store_id = :storeId
          AND o.is_deleted = false
        GROUP BY year, month
        ORDER BY year, month
    """, nativeQuery = true)
    List<Object[]> calculateStoreTotalIncomeGroupedByYearMonth(LocalDateTime start, LocalDateTime end, String storeId, String timezone);

    @Query(value = """
        SELECT
            EXTRACT(YEAR FROM (o.created_time AT TIME ZONE 'UTC' AT TIME ZONE :timezone)) AS year,
            EXTRACT(MONTH FROM (o.created_time AT TIME ZONE 'UTC' AT TIME ZONE :timezone)) AS month,
            EXTRACT(DAY FROM (o.created_time AT TIME ZONE 'UTC' AT TIME ZONE :timezone)) AS day,
            COALESCE(SUM(o.store_payout), 0) AS income
        FROM dccove_backend_order o
        WHERE o.created_time BETWEEN :start AND :end
          AND o.completed_at_store IS NOT NULL
          AND o.store_id = :storeId
          AND o.is_deleted = false
        GROUP BY year, month, day
        ORDER BY year, month, day
    """, nativeQuery = true)
    List<Object[]> calculateStoreTotalIncomeGroupedByYearMonthDay(LocalDateTime start, LocalDateTime end, String storeId, String timezone);

    @Query(value = """
        WITH customer_counts AS (
            SELECT
                COUNT(*) AS cnt
            FROM dccove_backend_order o
            JOIN dccove_backend_customer c ON c.id = o.customer_id
            WHERE o.completed_at_store IS NOT NULL
              AND o.store_id = :storeId
              AND o.is_deleted = false
              AND c.is_deleted = false
            GROUP BY LOWER(c.email)
        )
        SELECT
            COUNT(*) FILTER (WHERE cnt = 1) AS first_time_order,
            COUNT(*) FILTER (WHERE cnt = 2) AS second_time_order,
            COUNT(*) FILTER (WHERE cnt = 3) AS third_time_order,
            COUNT(*) FILTER (WHERE cnt = 4) AS fourth_time_order,
            COUNT(*) FILTER (WHERE cnt >= 5) AS fifth_plus_order
        FROM customer_counts;
    """, nativeQuery = true)
    Object[] getCustomerOrderCounts(String storeId);

    @Query(value = """
        WITH years_in_range AS (
            SELECT generate_series(
                EXTRACT(YEAR FROM CAST(:start AS timestamp))::int,
                EXTRACT(YEAR FROM CAST(:end AS timestamp))::int,
                1
            ) AS year
        )
        SELECT
            y.year,
            COALESCE(
                ROUND(
                    EXTRACT(EPOCH FROM AVG(
                        h.completed_at_store - h.delivered_to_store
                    )) / 86400
                )::INTEGER,
                0
            ) AS avg_days
        FROM years_in_range y
        LEFT JOIN dccove_backend_order h
            ON EXTRACT(
                YEAR FROM (
                    h.delivered_to_store AT TIME ZONE 'UTC'
                    AT TIME ZONE :timezone
                )
            ) <= y.year
            AND h.store_id = :storeId
            AND h.delivered_to_store IS NOT NULL
            AND h.completed_at_store IS NOT NULL
            AND h.completed_at_store >= h.delivered_to_store
            AND h.is_deleted = false
        GROUP BY y.year
        ORDER BY y.year
    """, nativeQuery = true)
    List<Object[]> avgOrderCompletionTimeGroupedByYear(LocalDateTime start, LocalDateTime end, String storeId, String timezone);

    @Query(value = """
        WITH months_in_range AS (
            SELECT
                EXTRACT(YEAR FROM d)::int AS year,
                EXTRACT(MONTH FROM d)::int AS month
            FROM generate_series(
                date_trunc('month', CAST(:start AS timestamp)),
                date_trunc('month', CAST(:end AS timestamp)),
                interval '1 month'
            ) d
        )
        SELECT
            m.year,
            m.month,
            COALESCE(
                ROUND(
                    EXTRACT(EPOCH FROM AVG(
                        h.completed_at_store - h.delivered_to_store
                    )) / 86400
                )::INTEGER,
                0
            ) AS avg_days
        FROM months_in_range m
        LEFT JOIN dccove_backend_order h
            ON (
                EXTRACT(YEAR FROM (
                    h.delivered_to_store AT TIME ZONE 'UTC' AT TIME ZONE :timezone
                )) * 100
                +
                EXTRACT(MONTH FROM (
                    h.delivered_to_store AT TIME ZONE 'UTC' AT TIME ZONE :timezone
                ))
            ) <= (m.year * 100 + m.month)
            AND h.store_id = :storeId
            AND h.delivered_to_store IS NOT NULL
            AND h.completed_at_store IS NOT NULL
            AND h.completed_at_store >= h.delivered_to_store
            AND h.is_deleted = false
        GROUP BY m.year, m.month
        ORDER BY m.year, m.month
    """, nativeQuery = true)
    List<Object[]> avgOrderCompletionTimeGroupedByYearMonth(LocalDateTime start, LocalDateTime end, String storeId, String timezone);

    @Query(value = """
        WITH days_in_range AS (
            SELECT
                EXTRACT(YEAR FROM d)::int AS year,
                EXTRACT(MONTH FROM d)::int AS month,
                EXTRACT(DAY FROM d)::int AS day
            FROM generate_series(
                CAST(:start AS timestamp),
                CAST(:end AS timestamp),
                interval '1 day'
            ) d
        )
        SELECT
            d.year,
            d.month,
            d.day,
            COALESCE(
                ROUND(
                    EXTRACT(EPOCH FROM AVG(
                        h.completed_at_store - h.delivered_to_store
                    )) / 86400
                )::INTEGER,
                0
            ) AS avg_days
        FROM days_in_range d
        LEFT JOIN dccove_backend_order h
            ON DATE(
                h.delivered_to_store AT TIME ZONE 'UTC' AT TIME ZONE :timezone
            ) <= MAKE_DATE(d.year, d.month, d.day)
            AND h.store_id = :storeId
            AND h.delivered_to_store IS NOT NULL
            AND h.completed_at_store IS NOT NULL
            AND h.completed_at_store >= h.delivered_to_store
            AND h.is_deleted = false
        GROUP BY d.year, d.month, d.day
        ORDER BY d.year, d.month, d.day
    """, nativeQuery = true)
    List<Object[]> avgOrderCompletionTimeGroupedByYearMonthDay(LocalDateTime start, LocalDateTime end, String storeId, String timezone);

    @Query(value = """
        SELECT CAST(
            ROUND(
                AVG(
                    EXTRACT(EPOCH FROM (
                        o.completed_at_store - o.delivered_to_store
                    ))
                ) / 86400.0
            ) AS BIGINT
        )
        FROM dccove_backend_order o
        WHERE o.store_id = :storeId
          AND o.delivered_to_store IS NOT NULL
          AND o.completed_at_store IS NOT NULL
          AND o.is_deleted = false
    """, nativeQuery = true)
    Long getAverageCompletionDays(String storeId);

    @Query(value = """
        SELECT CAST(
            ROUND(
                AVG(
                    EXTRACT(EPOCH FROM (
                        o.completed_at_store - o.delivered_to_store
                    ))
                ) / 86400.0
            ) AS BIGINT
        )
        FROM dccove_backend_order o
        WHERE o.store_id = :storeId
          AND o.delivered_to_store IS NOT NULL
          AND o.completed_at_store IS NOT NULL
          AND o.created_time >= :thirtyDaysAgo
          AND o.is_deleted = false
    """, nativeQuery = true)
    Long getAverageCompletionDaysInLastThirtyDays(String storeId, LocalDateTime thirtyDaysAgo);
}

