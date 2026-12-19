package com.dccove.backend.helper;

import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.entity.SupportedCountryEntity;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.repository.SupportedCountryRepository;
import org.springframework.stereotype.Component;

@Component
public class SupportedCountriesHelper {

    private final SupportedCountryRepository supportedCountryRepository;

    public SupportedCountriesHelper(SupportedCountryRepository supportedCountryRepository) {
        this.supportedCountryRepository = supportedCountryRepository;
    }

    public SupportedCountryEntity fetchSupportedCountryEntity(String country) {
        if (country == null || country.isBlank()) {
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() + " - Null or empty country");
        }
        SupportedCountryEntity supportedCountryEntity = supportedCountryRepository.findByNameIgnoreCase(country);
        if (supportedCountryEntity == null) {
            throw new ApiException(ExceptionErrorCode.COUNTRY_NOT_SUPPORTED.getCode(),
                    ExceptionErrorCode.COUNTRY_NOT_SUPPORTED.getMessage());
        }
        return supportedCountryEntity;
    }

    public String getRegionCode(String country) {
        SupportedCountryEntity supportedCountryEntity = fetchSupportedCountryEntity(country);
        return supportedCountryEntity.getRegionCode();
    }

}
