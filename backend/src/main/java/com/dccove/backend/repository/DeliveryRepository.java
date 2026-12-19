package com.dccove.backend.repository;

import com.dccove.backend.entity.DeliveryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface DeliveryRepository extends JpaRepository<DeliveryEntity, String>  {

    @Query("""
        SELECT d
        FROM DeliveryEntity d
        JOIN FETCH d.order o
        WHERE o.store.id = :storeId
          AND d.scheduledDateTime IS NOT NULL
          AND o.orderNumber IS NOT NULL
          AND d.scheduledDateTime > :now
          AND o.status <> 'DELIVERY_TO_CUSTOMER_COMPLETED'
    """)
    List<DeliveryEntity> findScheduledPickupOrDeliveriesByStoreId(String storeId, LocalDateTime now);
}
