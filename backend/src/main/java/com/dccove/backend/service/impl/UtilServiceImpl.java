package com.dccove.backend.service.impl;

import com.dccove.backend.dto.request.BaseSearchRequestDTO;
import com.dccove.backend.dto.response.SupportedCountriesResponseDTO;
import com.dccove.backend.mapper.UtilMapper;
import com.dccove.backend.repository.SupportedCountryRepository;
import com.dccove.backend.service.UtilService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.zone.ZoneRulesProvider;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class UtilServiceImpl implements UtilService {

    private final SupportedCountryRepository supportedCountryRepository;
    private final UtilMapper utilMapper;

    public UtilServiceImpl(SupportedCountryRepository supportedCountryRepository, UtilMapper utilMapper) {
        this.supportedCountryRepository = supportedCountryRepository;
        this.utilMapper = utilMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<SupportedCountriesResponseDTO> querySupportedCountries(BaseSearchRequestDTO baseSearchRequestDTO) {
        String searchTerm = baseSearchRequestDTO.getSearchTerm();
        List<SupportedCountriesResponseDTO> response;
        if (searchTerm == null || searchTerm.isBlank()) {
            response = utilMapper.toDtoList(supportedCountryRepository.findAll());
        } else {
            response = utilMapper.toDtoList(supportedCountryRepository.findByNameContainingIgnoreCase(searchTerm));
        }
        return response;
    }

}
