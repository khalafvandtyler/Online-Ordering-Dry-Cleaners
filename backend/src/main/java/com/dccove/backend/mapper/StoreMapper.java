package com.dccove.backend.mapper;

import com.dccove.backend.dto.request.StoreBusinessHourAddRequestDTO;
import com.dccove.backend.dto.request.StoreModifyRegisterCompletionRequestDTO;
import com.dccove.backend.dto.request.StoreModifyRequestDTO;
import com.dccove.backend.dto.response.ItemsWithCategoriesQueryResponseDTO;
import com.dccove.backend.dto.response.StoreQueryResponseDTO;
import com.dccove.backend.entity.BusinessHourEntity;
import com.dccove.backend.entity.StoreEntity;
import com.dccove.backend.helper.ItemHelper;
import org.mapstruct.*;

@Mapper(
        componentModel = "spring",
        uses = {ItemMapper.class, ItemHelper.class},
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE
)
public interface StoreMapper {

    @Mapping(target = "items", ignore = true)
    StoreQueryResponseDTO toDto(StoreEntity entity);

    StoreEntity toEntity(StoreModifyRegisterCompletionRequestDTO dto);

    @Mapping(target = "businessHours", ignore = true)
    void updateFromDto(StoreModifyRequestDTO dto, @MappingTarget StoreEntity entity);

    BusinessHourEntity toBusinessHourEntity(StoreBusinessHourAddRequestDTO dto);

    void updateFromBusinessHourDto(StoreBusinessHourAddRequestDTO dto, @MappingTarget BusinessHourEntity entity);
}