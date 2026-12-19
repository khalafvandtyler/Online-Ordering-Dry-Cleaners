package com.dccove.backend.repository;

import com.dccove.backend.entity.DiscountEntity;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DiscountRepository extends JpaRepository<DiscountEntity, String>, JpaSpecificationExecutor<DiscountEntity> {

    boolean existsByCodeAndStoreId(String code, String storeId);

    Optional<DiscountEntity> findByIdAndStoreId(String discountId, String storeId);

    void deleteByIdAndStoreId(String id, String storeId);

    List<DiscountEntity> findAllByStoreId(String storeId, Sort sort);

    List<DiscountEntity> findAllByIdInAndStoreId(List<String> discountIds, String storeId);

    Optional<DiscountEntity> findByCodeAndStoreId(String code, String storeId);

    @Modifying
    @Query("""
        UPDATE DiscountEntity d
        SET d.isUsed = true
        WHERE d.id IN :ids
          AND d.store.id = :storeId
    """)
    void markAsUsed(List<String> ids, String storeId);

}
