package com.dccove.backend.repository;

import com.dccove.backend.entity.ForgotPasswordSessionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ForgotPasswordSessionRepository extends JpaRepository<ForgotPasswordSessionEntity, String> {

}
