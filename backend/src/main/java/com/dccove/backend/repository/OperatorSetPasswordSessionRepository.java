package com.dccove.backend.repository;

import com.dccove.backend.entity.OperatorSetPasswordSessionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface OperatorSetPasswordSessionRepository extends JpaRepository<OperatorSetPasswordSessionEntity, String> {

    Optional<OperatorSetPasswordSessionEntity> findByOperatorId(String operatorId);

}
