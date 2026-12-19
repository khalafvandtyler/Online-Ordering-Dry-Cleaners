package com.dccove.backend.mapper;

import com.dccove.backend.dto.request.DiscountAddRequestDTO;
import com.dccove.backend.dto.request.DiscountModifyRequestDTO;
import com.dccove.backend.dto.response.DiscountQueryResponseDTO;
import com.dccove.backend.entity.DiscountEntity;
import com.dccove.backend.entity.OrderDiscountEntity;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface DiscountMapper {

    DiscountEntity toEntity(DiscountAddRequestDTO dto);

    void updateFromDto(DiscountModifyRequestDTO dto, @MappingTarget DiscountEntity entity);

    DiscountQueryResponseDTO toDto(DiscountEntity entity);

    List<DiscountQueryResponseDTO> toDtoList(List<DiscountEntity> entityList);

    @Mapping(source = "id", target = "discountId")
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "creatorId", ignore = true)
    @Mapping(target = "updaterId", ignore = true)
    @Mapping(target = "createdTime", ignore = true)
    @Mapping(target = "updatedTime", ignore = true)
    @Mapping(target = "isDeleted", ignore = true)
    @Mapping(target = "dataVersion", ignore = true)
    OrderDiscountEntity toOrderDiscountEntity(DiscountEntity discountEntity);

    List<OrderDiscountEntity> toOrderDiscountEntityList(List<DiscountEntity> discountEntities);
}
