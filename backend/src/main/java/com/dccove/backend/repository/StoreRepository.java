package com.dccove.backend.repository;

import com.dccove.backend.entity.StoreEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StoreRepository extends JpaRepository<StoreEntity, String> {

    // This includes all the results, including the deleted ones (is_deleted = true or is_deleted = false)
    @Query(value = """
    SELECT EXISTS (
        SELECT 1
        FROM dccove_backend_store
        WHERE LOWER(dccove_store_name) = LOWER(:dccoveStoreName)
    )
    """, nativeQuery = true)
    boolean existsByDccoveStoreNameIgnoreCaseIncludingDeleted(String dccoveStoreName);

    Optional<StoreEntity> findByDccoveStoreNameIgnoreCase(String dccoveStoreName);

}
