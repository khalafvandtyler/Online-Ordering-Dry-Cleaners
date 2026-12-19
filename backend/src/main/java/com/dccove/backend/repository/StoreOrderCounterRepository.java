package com.dccove.backend.repository;

import com.dccove.backend.entity.StoreOrderCounterEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface StoreOrderCounterRepository extends JpaRepository<StoreOrderCounterEntity, String> {

    @Query(value = """
        UPDATE dccove_backend_store_order_counter
        SET next_order_number = next_order_number + 1
        WHERE store_id = :storeId
        RETURNING next_order_number
    """, nativeQuery = true)
    Long incrementAndGetNextOrderNumber(String storeId);

}