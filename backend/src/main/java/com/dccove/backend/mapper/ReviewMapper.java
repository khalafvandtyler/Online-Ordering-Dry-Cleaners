package com.dccove.backend.mapper;

import com.dccove.backend.dto.request.ReviewAddRequestDTO;
import com.dccove.backend.dto.request.ReviewModifyRequestDTO;
import com.dccove.backend.dto.response.ReviewQueryPublicEndpointResponseDTO;
import com.dccove.backend.dto.response.ReviewQueryResponseDTO;
import com.dccove.backend.entity.ReviewEntity;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface ReviewMapper {

    ReviewEntity toEntity(ReviewAddRequestDTO reviewAddRequestDTO);

    ReviewQueryPublicEndpointResponseDTO toPublicEndpointDto(ReviewEntity reviewEntity);

    @Mapping(source = "order.orderNumber", target = "orderNumber")
    ReviewQueryResponseDTO toDto(ReviewEntity reviewEntity);

    void updateFromDto(ReviewAddRequestDTO reviewAddRequestDTO, @MappingTarget ReviewEntity reviewEntity);

    void updateFromDto(ReviewModifyRequestDTO reviewModifyRequestDTO, @MappingTarget ReviewEntity reviewEntity);
}
