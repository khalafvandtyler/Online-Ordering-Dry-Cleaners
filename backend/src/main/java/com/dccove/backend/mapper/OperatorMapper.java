package com.dccove.backend.mapper;

import com.dccove.backend.dto.request.OperatorAddRequestDTO;
import com.dccove.backend.dto.request.OperatorModifyRequestDTO;
import com.dccove.backend.dto.request.ProfileModifyRequestDTO;
import com.dccove.backend.dto.response.OperatorQueryResponseDTO;
import com.dccove.backend.dto.response.OperatorLoginResponseDTO;
import com.dccove.backend.entity.OperatorEntity;
import com.dccove.backend.entity.SessionEntity;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface OperatorMapper {

    OperatorEntity toEntity(OperatorAddRequestDTO operatorAddRequestDTO);

    OperatorQueryResponseDTO toDto(OperatorEntity operatorEntity);

    List<OperatorQueryResponseDTO> toDtoList(List<OperatorEntity> operatorEntities);

    void updateEntityFromDto(OperatorModifyRequestDTO operatorModifyRequestDTO, @MappingTarget OperatorEntity operatorEntity);

    void updateEntityFromDto(ProfileModifyRequestDTO profileModifyRequestDTO, @MappingTarget OperatorEntity operatorEntity);

    @Mapping(source = "id", target = "token")
    @Mapping(source = "operator.id", target = "operatorId")
    OperatorLoginResponseDTO toDto(SessionEntity entity);
}
