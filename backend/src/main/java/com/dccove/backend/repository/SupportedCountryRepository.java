package com.dccove.backend.repository;

import com.dccove.backend.entity.SupportedCountryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SupportedCountryRepository extends JpaRepository<SupportedCountryEntity, String> {

    List<SupportedCountryEntity> findByNameContainingIgnoreCase(String searchTerm);

    SupportedCountryEntity findByNameIgnoreCase(String name);
}
