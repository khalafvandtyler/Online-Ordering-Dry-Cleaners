package com.dccove.backend.repository;

import com.dccove.backend.entity.StoreRegistrationSessionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface StoreRegistrationSessionRepository  extends JpaRepository<StoreRegistrationSessionEntity, String>  {
}
