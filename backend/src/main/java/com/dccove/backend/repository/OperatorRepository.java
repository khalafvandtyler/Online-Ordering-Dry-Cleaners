package com.dccove.backend.repository;

import com.dccove.backend.entity.OperatorEntity;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OperatorRepository extends JpaRepository<OperatorEntity, String>, JpaSpecificationExecutor<OperatorEntity> {

    List<OperatorEntity> findAllByStoreId(String storeId, Sort sort);

    Optional<OperatorEntity> findByIdAndStoreId(String id, String storeId);

    Boolean existsByEmailIgnoreCase(String email);

    OperatorEntity findByEmailIgnoreCase(String email);

    boolean existsByFirstNameIgnoreCaseAndLastNameIgnoreCaseAndStoreId(String firstName, String lastName, String storeId);

    boolean existsByRoleAndStoreIdAndIdNot(String role, String storeId, String id);
}
