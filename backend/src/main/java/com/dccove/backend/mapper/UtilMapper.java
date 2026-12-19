package com.dccove.backend.mapper;

import com.dccove.backend.dto.response.SupportedCountriesResponseDTO;
import com.dccove.backend.entity.SupportedCountryEntity;
import org.mapstruct.Mapper;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface UtilMapper {

    UtilMapper INSTANCE = Mappers.getMapper(UtilMapper.class);

    SupportedCountriesResponseDTO toDto(SupportedCountryEntity supportedCountryEntity);

    List<SupportedCountriesResponseDTO> toDtoList(List<SupportedCountryEntity> supportedCountryEntities);
}
