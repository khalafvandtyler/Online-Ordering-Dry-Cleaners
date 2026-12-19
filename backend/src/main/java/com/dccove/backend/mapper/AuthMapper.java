package com.dccove.backend.mapper;

import com.dccove.backend.dto.request.BaseAddressRequestDTO;
import com.dccove.backend.entity.AddressEntity;
import org.mapstruct.Mapper;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface AuthMapper {

    AddressEntity toAddressEntity(BaseAddressRequestDTO baseAddressRequestDTO);

}
