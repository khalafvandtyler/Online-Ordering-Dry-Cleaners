package com.dccove.backend.mapper;

import com.dccove.backend.dto.request.ItemAddRequestDTO;
import com.dccove.backend.dto.request.ItemModifyRequestDTO;
import com.dccove.backend.dto.response.ItemQueryResponseDTO;
import com.dccove.backend.entity.ItemEntity;
import com.dccove.backend.entity.OrderItemEntity;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface ItemMapper {

    ItemEntity toEntity(ItemAddRequestDTO dto);

    ItemQueryResponseDTO toDto(ItemEntity entity);

    List<ItemQueryResponseDTO> toDtoList(List<ItemEntity> entities);

    void updateFromDto(ItemModifyRequestDTO dto, @MappingTarget ItemEntity entity);

    List<OrderItemEntity> toOrderItemEntityList(List<ItemEntity> entities);

    @Mapping(source = "id", target = "itemId")
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "creatorId", ignore = true)
    @Mapping(target = "updaterId", ignore = true)
    @Mapping(target = "createdTime", ignore = true)
    @Mapping(target = "updatedTime", ignore = true)
    @Mapping(target = "isDeleted", ignore = true)
    @Mapping(target = "dataVersion", ignore = true)
    OrderItemEntity toOrderItemEntity(ItemEntity entity);

}
