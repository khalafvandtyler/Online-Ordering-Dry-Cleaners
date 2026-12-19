package com.dccove.backend.mapper;

import com.dccove.backend.dto.client.*;
import com.dccove.backend.dto.client.doordash.DoorDashDeliveryQuoteRequest;
import com.dccove.backend.dto.client.doordash.DoorDashDeliveryQuoteResponse;
import com.dccove.backend.dto.client.doordash.DoorDashDeliveryRequest;
import com.dccove.backend.dto.client.doordash.DoorDashDeliveryResponse;
import com.dccove.backend.dto.client.uber.*;
import com.dccove.backend.dto.request.BaseAddressRequestDTO;
import com.dccove.backend.entity.AddressEntity;
import com.dccove.backend.util.CalendarUtil;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;
import com.dccove.backend.util.JsonUtil;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Mapper(componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE,
        imports = { JsonUtil.class })
public interface DeliveryMapper {

    DeliveryMapper INSTANCE = Mappers.getMapper(DeliveryMapper.class);

    @Mapping(target = "pickupAddress",
            expression = "java(JsonUtil.toJson(toUberAddress(deliveryQuoteRequestDTO.getPickupAddress())))")
    @Mapping(target = "dropOffAddress",
            expression = "java(JsonUtil.toJson(toUberAddress(deliveryQuoteRequestDTO.getDropOffAddress())))")
    UberDeliveryQuoteRequest toUberQuoteRequestDto(DeliveryQuoteRequestDTO deliveryQuoteRequestDTO);

    DeliveryQuoteResponseDTO toDeliveryQuoteResponseDto(UberDeliveryQuoteResponse uberDeliveryQuoteResponse);

    @Mapping(target = "pickupAddress",
            expression = "java(JsonUtil.toJson(toUberAddress(deliveryRequestDTO.getPickupAddress())))")
    @Mapping(target = "dropOffAddress",
            expression = "java(JsonUtil.toJson(toUberAddress(deliveryRequestDTO.getDropOffAddress())))")
    UberDeliveryRequest toUberDeliveryRequestDto(DeliveryRequestDTO deliveryRequestDTO);

    DeliveryResponseDTO toDeliveryResponseDto(UberDeliveryResponse uberDeliveryResponse);

    BaseDeliveryAddressRequestDTO toBaseDeliveryAddressRequestDto(AddressEntity addressEntity);

    BaseDeliveryAddressRequestDTO toBaseDeliveryAddressRequestDto(BaseAddressRequestDTO baseAddressRequestDTO);

    @Mapping(target = "streetAddress",
            expression = "java(mapStreetAddress(baseDeliveryAddressRequestDTO.getStreetAddress()," +
                    " baseDeliveryAddressRequestDTO.getUnit()))")
    UberAddress toUberAddress(BaseDeliveryAddressRequestDTO baseDeliveryAddressRequestDTO);

    DoorDashDeliveryQuoteRequest toDoorDashDeliveryQuoteRequestDto(DeliveryQuoteRequestDTO deliveryQuoteRequestDTO);

    DeliveryQuoteResponseDTO toDeliveryQuoteResponseDto(DoorDashDeliveryQuoteResponse doorDashDeliveryQuoteResponse);

    DoorDashDeliveryRequest toDoorDashDeliveryRequestDto(DeliveryRequestDTO deliveryRequestDTO);

    DeliveryResponseDTO toDeliveryResponseDto(DoorDashDeliveryResponse doorDashDeliveryResponse);

    default List<String> mapStreetAddress(String streetAddress, String unit) {
        List<String> list = new ArrayList<>();
        list.add(streetAddress);
        if (unit != null && !unit.isBlank()) {
            list.add(unit);
        }
        return list;
    }

    default BigDecimal mapCost(Long value) {
        if (value == null) {
            return null;
        }
        // Divide by 100 to convert from "cents" to "dollars"
        return BigDecimal.valueOf(value).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
    }

    default LocalDateTime convertRFC3339TimestampOrISO8601FormatToUtc(String rfc3339Timestamp) {
        if (rfc3339Timestamp == null || rfc3339Timestamp.isEmpty()) {
            return null;
        }
        return CalendarUtil.convertRFC3339TimestampOrISO8601FormatToUtc(rfc3339Timestamp);
    }

    default String toStringAddress(BaseDeliveryAddressRequestDTO baseDeliveryAddressRequestDTO) {
        if (baseDeliveryAddressRequestDTO == null) {
            return "";
        }
        StringBuilder sb = new StringBuilder();
        if (baseDeliveryAddressRequestDTO.getStreetAddress() != null && !baseDeliveryAddressRequestDTO.getStreetAddress().isBlank()) {
            sb.append(baseDeliveryAddressRequestDTO.getStreetAddress()).append(", ");
        }
        if (baseDeliveryAddressRequestDTO.getUnit() != null && !baseDeliveryAddressRequestDTO.getUnit().isBlank()) {
            sb.append(baseDeliveryAddressRequestDTO.getUnit()).append(", ");
        }
        if (baseDeliveryAddressRequestDTO.getCity() != null && !baseDeliveryAddressRequestDTO.getCity().isBlank()) {
            sb.append(baseDeliveryAddressRequestDTO.getCity()).append(", ");
        }
        if (baseDeliveryAddressRequestDTO.getState() != null && !baseDeliveryAddressRequestDTO.getState().isBlank()) {
            sb.append(baseDeliveryAddressRequestDTO.getState()).append(", ");
        }
        if (baseDeliveryAddressRequestDTO.getCountry() != null && !baseDeliveryAddressRequestDTO.getCountry().isBlank()) {
            sb.append(baseDeliveryAddressRequestDTO.getCountry()).append(", ");
        }
        if (baseDeliveryAddressRequestDTO.getPostalCode() != null && !baseDeliveryAddressRequestDTO.getPostalCode().isBlank()) {
            sb.append(baseDeliveryAddressRequestDTO.getPostalCode());
        } else if (sb.length() > 2) {
            // remove trailing ", "
            sb.setLength(sb.length() - 2);
        }
        return sb.toString();
    }
}
