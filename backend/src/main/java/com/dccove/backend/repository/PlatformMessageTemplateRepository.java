package com.dccove.backend.repository;

import com.dccove.backend.entity.PlatformMessageTemplateEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PlatformMessageTemplateRepository extends JpaRepository<PlatformMessageTemplateEntity, String> {

    Optional<PlatformMessageTemplateEntity> findByNameAndLocale(String messageTemplateName, String locale);

}
