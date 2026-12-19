package com.dccove.backend.repository;

import com.dccove.backend.entity.ItemEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ItemRepository extends JpaRepository<ItemEntity, String>, JpaSpecificationExecutor<ItemEntity> {

    Optional<ItemEntity> findByIdAndStoreId(String id, String storeId);

    List<ItemEntity> findAllByIdInAndStoreId(List<String> itemIds, String storeId);

    List<ItemEntity> findAllByStoreId(String storeId);

    boolean existsByNameIgnoreCaseAndCategoryAndStoreId(String name, String category, String storeId);

    boolean existsByNameIgnoreCaseAndCategoryAndStoreIdAndIdNot(String name, String category, String storeId, String id);
}
