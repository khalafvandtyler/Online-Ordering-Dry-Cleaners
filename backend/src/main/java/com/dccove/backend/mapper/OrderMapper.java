package com.dccove.backend.mapper;

import com.dccove.backend.constant.DeliveryTypeEnum;
import com.dccove.backend.dto.request.BaseOrderAddRequestDTO;
import com.dccove.backend.dto.response.CustomerQueryResponseDTO;
import com.dccove.backend.dto.response.OrderQueryResponseDTO;
import com.dccove.backend.dto.response.OrderQueryStatusResponseDTO;
import com.dccove.backend.entity.CustomerEntity;
import com.dccove.backend.entity.DeliveryEntity;
import com.dccove.backend.entity.OrderEntity;
import com.dccove.backend.entity.StoreEntity;
import com.dccove.backend.helper.ItemHelper;
import com.dccove.backend.util.CalendarUtil;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.ReportingPolicy;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

@Mapper(componentModel = "spring",
        uses = {ItemMapper.class, ItemHelper.class},
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface OrderMapper {

    OrderEntity toEntity(BaseOrderAddRequestDTO dto);

    @Mapping(target = "pickupTrackingUrl",
            expression = "java(getTrackingUrl(entity, com.dccove.backend.constant.DeliveryTypeEnum.PICKUP))")
    @Mapping(target = "deliveryTrackingUrl",
            expression = "java(getTrackingUrl(entity, com.dccove.backend.constant.DeliveryTypeEnum.DELIVERY))")
    @Mapping(target = "pickupScheduledDateTime",
            expression = "java(getScheduledPickupOrDeliveryDateTime(entity, entity.getStore(), com.dccove.backend.constant.DeliveryTypeEnum.PICKUP))")
    @Mapping(target = "deliveryScheduledDateTime",
            expression = "java(getScheduledPickupOrDeliveryDateTime(entity, entity.getStore(), com.dccove.backend.constant.DeliveryTypeEnum.DELIVERY))")
    @Mapping(target = "pickupAndDeliveryFees", expression = "java(getPickupAndDeliveryFees(entity))")
    @Mapping(target = "orderItems", source = "orderItems", qualifiedByName = "groupOrderItemsByCategory")
    @Mapping(target = "createdTime",
            expression = "java(convertFromUtc(entity.getCreatedTime(), entity.getStore().getTimeZone()))"
    )
    @Mapping(target = "deliveredToStore",
            expression = "java(convertFromUtc(entity.getDeliveredToStore(), entity.getStore().getTimeZone()))"
    )
    @Mapping(target = "completedAtStore",
            expression = "java(convertFromUtc(entity.getCompletedAtStore(), entity.getStore().getTimeZone()))"
    )
    OrderQueryResponseDTO toDto(OrderEntity entity);

    List<OrderQueryResponseDTO> toDtoList(List<OrderEntity> entities);

    @Mapping(target = "pickupTrackingUrl",
            expression = "java(getTrackingUrl(entity, com.dccove.backend.constant.DeliveryTypeEnum.PICKUP))")
    @Mapping(target = "deliveryTrackingUrl",
            expression = "java(getTrackingUrl(entity, com.dccove.backend.constant.DeliveryTypeEnum.DELIVERY))")
    @Mapping(target = "pickupScheduledDateTime",
            expression = "java(getScheduledPickupOrDeliveryDateTime(entity, entity.getStore(), com.dccove.backend.constant.DeliveryTypeEnum.PICKUP))")
    @Mapping(target = "deliveryScheduledDateTime",
            expression = "java(getScheduledPickupOrDeliveryDateTime(entity, entity.getStore(), com.dccove.backend.constant.DeliveryTypeEnum.DELIVERY))")
    OrderQueryStatusResponseDTO toQueryStatusDto(OrderEntity entity);

    CustomerQueryResponseDTO toDto(CustomerEntity customerEntity);

    default String getTrackingUrl(OrderEntity order, DeliveryTypeEnum type) {
        if (order == null || order.getDeliveries() == null || type == null) {
            return null;
        }
        return order.getDeliveries().stream()
                .filter(Objects::nonNull)
                .filter(delivery -> type.name().equals(delivery.getType()))
                .map(DeliveryEntity::getTrackingUrl)
                .filter(Objects::nonNull)
                .findFirst()
                .orElse(null);
    }

    default LocalDateTime convertFromUtc(LocalDateTime utcDate, String timeZone) {
        return CalendarUtil.convertFromUtc(utcDate, timeZone);
    }

    default BigDecimal getPickupAndDeliveryFees(OrderEntity order) {
        if (order == null || order.getDeliveries() == null) {
            return null;
        }
        return order.getDeliveries().stream()
                .filter(Objects::nonNull)
                .filter(delivery -> DeliveryTypeEnum.PICKUP.name().equals(delivery.getType()))
                .map(DeliveryEntity::getQuoteCost)
                .filter(Objects::nonNull)
                .findFirst()
                .map(quoteCost -> quoteCost.multiply(BigDecimal.valueOf(2)))
                .orElse(null);
    }

    default LocalDateTime getScheduledPickupOrDeliveryDateTime(OrderEntity order, StoreEntity store, DeliveryTypeEnum type) {
        if (order == null || store == null || order.getDeliveries() == null || type == null) {
            return null;
        }
        LocalDateTime scheduledDateTime = order.getDeliveries().stream()
                .filter(Objects::nonNull)
                .filter(delivery -> type.name().equals(delivery.getType()))
                .map(DeliveryEntity::getScheduledDateTime)
                .filter(Objects::nonNull)
                .findFirst()
                .orElse(null);

        return scheduledDateTime != null ? CalendarUtil.convertFromUtc(scheduledDateTime, store.getTimeZone()) : null;
    }


}
