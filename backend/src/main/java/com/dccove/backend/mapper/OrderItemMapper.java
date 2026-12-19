package com.dccove.backend.mapper;

import com.dccove.backend.dto.response.OrderItemQueryResponseDTO;
import com.dccove.backend.entity.OrderItemEntity;
import com.dccove.backend.helper.ItemHelper;
import org.mapstruct.Mapper;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.ReportingPolicy;

import java.util.List;

@Mapper(componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface OrderItemMapper {

    OrderItemQueryResponseDTO toDto(OrderItemEntity entity);

    List<OrderItemQueryResponseDTO> toDtoList(List<OrderItemEntity> entities);
}
