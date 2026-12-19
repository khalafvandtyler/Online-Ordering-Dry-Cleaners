package com.dccove.backend.service;

import com.dccove.backend.dto.request.BaseSearchRequestDTO;
import com.dccove.backend.dto.response.SupportedCountriesResponseDTO;

import java.util.List;

public interface UtilService {

    List<SupportedCountriesResponseDTO> querySupportedCountries(BaseSearchRequestDTO baseSearchRequestDTO);

}
