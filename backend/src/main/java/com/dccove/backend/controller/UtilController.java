package com.dccove.backend.controller;

import com.dccove.backend.dto.request.BaseSearchRequestDTO;
import com.dccove.backend.dto.response.SupportedCountriesResponseDTO;
import com.dccove.backend.handler.ApiResponse;
import com.dccove.backend.service.UtilService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class UtilController {

    private final UtilService utilService;

    public UtilController(UtilService utilService) {
        this.utilService = utilService;
    }

    @PostMapping("/api/util/query-or-search-supported-countries/v1")
    public ApiResponse<List<SupportedCountriesResponseDTO>> querySupportedCountries(
            @Valid @RequestBody BaseSearchRequestDTO baseSearchRequestDTO) throws Exception {
        return ApiResponse.ok(utilService.querySupportedCountries(baseSearchRequestDTO));
    }
}
