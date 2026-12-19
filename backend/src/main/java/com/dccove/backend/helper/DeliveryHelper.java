package com.dccove.backend.helper;

import com.dccove.backend.constant.DeliveryTypeEnum;
import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.constant.LocaleEnum;
import com.dccove.backend.constant.OrderStatusEnum;
import com.dccove.backend.dto.client.BaseDeliveryAddressRequestDTO;
import com.dccove.backend.dto.client.DeliveryManifestItem;
import com.dccove.backend.dto.client.DeliveryRequestDTO;
import com.dccove.backend.dto.client.DeliveryResponseDTO;
import com.dccove.backend.entity.CustomerEntity;
import com.dccove.backend.entity.DeliveryEntity;
import com.dccove.backend.entity.OrderEntity;
import com.dccove.backend.entity.StoreEntity;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.mapper.DeliveryMapper;
import com.dccove.backend.service.DeliveryService;
import com.dccove.backend.util.CalendarUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Component
@Slf4j
public class DeliveryHelper {

    private final DeliveryService deliveryService;
    private final DeliveryMapper deliveryMapper;
    private final SupportedCountriesHelper supportedCountriesHelper;
    private final OrderHelper orderHelper;

    public DeliveryHelper(DeliveryService deliveryService,
                          DeliveryMapper deliveryMapper,
                          SupportedCountriesHelper supportedCountriesHelper,
                          OrderHelper orderHelper) {
        this.deliveryService = deliveryService;
        this.deliveryMapper = deliveryMapper;
        this.supportedCountriesHelper = supportedCountriesHelper;
        this.orderHelper = orderHelper;
    }

    public void createPickupOrDeliveryAndModifyOrderStatus(OrderEntity orderEntity, Boolean isPickingUpFromCustomer) {
        try {
            String deliveryType = isPickingUpFromCustomer ? DeliveryTypeEnum.PICKUP.name() : DeliveryTypeEnum.DELIVERY.name();
            DeliveryEntity deliveryEntity = orderEntity.getDeliveries().stream()
                    .filter(delivery -> deliveryType.equals(delivery.getType()))
                    .findFirst()
                    .orElse(null);
            if (deliveryEntity != null && (deliveryEntity.getProviderDeliveryId() != null || deliveryEntity.getTrackingUrl() != null)) {
                log.info("Delivery type={} already created for orderId={}", deliveryType, orderEntity.getId());
                return;
            }
            if (deliveryEntity == null) {
                throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                        ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage());
            }
            DeliveryRequestDTO deliveryRequestDTO = buildDeliveryRequest(orderEntity, deliveryEntity, isPickingUpFromCustomer);
            deliveryRequestDTO.setRegionCode(supportedCountriesHelper.getRegionCode(orderEntity.getStore().getAddress().getCountry()));
            DeliveryResponseDTO response = deliveryService.createDelivery(deliveryRequestDTO);
            String status;
            if (response == null) {
                status = isPickingUpFromCustomer ? OrderStatusEnum.PICKUP_FROM_CUSTOMER_FAILED.name() :
                        OrderStatusEnum.PICKUP_FROM_STORE_FAILED.name();
            } else if (deliveryEntity.getScheduledDateTime() != null) {
                status = isPickingUpFromCustomer ? OrderStatusEnum.PICKUP_FROM_CUSTOMER_SCHEDULED.name() :
                        OrderStatusEnum.PICKUP_FROM_STORE_SCHEDULED.name();
            } else {
                status = isPickingUpFromCustomer ? OrderStatusEnum.PICKUP_FROM_CUSTOMER_REQUESTED.name() :
                        OrderStatusEnum.PICKUP_FROM_STORE_REQUESTED.name();
            }
            if (response != null && response.getTrackingUrl() != null) {
                deliveryEntity.setProviderName(response.getProviderName());
                deliveryEntity.setProviderDeliveryId(response.getDeliveryId());
                deliveryEntity.setTrackingUrl(response.getTrackingUrl());
            }
            orderHelper.saveAndUpdateWebsocket(orderEntity, status);

        } catch (Exception ex) {
            log.error("Failed to create Uber pickup for orderId={}, storeId={}", orderEntity.getId(),
                    orderEntity.getStore().getId(), ex);
            try {
                if (isPickingUpFromCustomer) {
                    orderHelper.saveAndUpdateWebsocket(orderEntity, OrderStatusEnum.PICKUP_FROM_CUSTOMER_FAILED.name());
                } else {
                    orderHelper.saveAndUpdateWebsocket(orderEntity, OrderStatusEnum.PICKUP_FROM_STORE_FAILED.name());
                }
            } catch (Exception inner) {
                log.error("Also failed to update order status after Uber failure for orderId={}, storeId={}",
                        orderEntity.getId(), orderEntity.getStore().getId(), inner);
            }
            throw new ApiException(ExceptionErrorCode.CREATE_DELIVERY_FAILED.getCode(),
                    ExceptionErrorCode.CREATE_DELIVERY_FAILED.getMessage());
        }
    }

    private DeliveryRequestDTO buildDeliveryRequest(OrderEntity orderEntity, DeliveryEntity deliveryEntity, boolean isPickingUpFromCustomer) {
        CustomerEntity customerEntity = orderEntity.getCustomer();
        StoreEntity storeEntity = orderEntity.getStore();
        if (customerEntity == null || storeEntity == null || deliveryEntity == null) {
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage());
        }

        String customerName = Stream.of(customerEntity.getFirstName(), customerEntity.getLastName())
                .filter(name -> name != null && !name.trim().isEmpty())
                .collect(Collectors.joining(" "));
        String pickupName;
        String pickupPhoneNumber;
        BaseDeliveryAddressRequestDTO pickupAddress;
        String pickupNotes = "";
        StringBuilder pickupNotesSb;
        String dropOffName;
        String dropOffPhoneNumber;
        BaseDeliveryAddressRequestDTO dropOffAddress;
        String dropOffNotes = "";
        StringBuilder dropOffNotesSb;
        String undeliverableAction;
        String externalId;
        if (isPickingUpFromCustomer) {
            pickupName = customerName;
            pickupPhoneNumber = customerEntity.getPhone();
            pickupAddress = deliveryMapper.toBaseDeliveryAddressRequestDto(customerEntity.getAddress());
            pickupNotesSb = new StringBuilder();
            appendUnitNumberAndBuzzer(pickupNotesSb, customerEntity.getAddress().getBuzzer(),
                    customerEntity.getAddress().getUnit(), storeEntity);
            pickupNotes = pickupNotesSb.toString();
            dropOffName = storeEntity.getName();
            dropOffPhoneNumber = storeEntity.getPhone();
            dropOffAddress = deliveryMapper.toBaseDeliveryAddressRequestDto(storeEntity.getAddress());
            dropOffNotesSb = new StringBuilder();
            appendUnitNumberAndBuzzer(dropOffNotesSb, storeEntity.getAddress().getBuzzer(),
                    storeEntity.getAddress().getUnit(), storeEntity);
            appendOrderNumber(dropOffNotesSb, orderEntity.getOrderNumber(), storeEntity);
            dropOffNotes = dropOffNotesSb.toString();
            undeliverableAction = "return";
            externalId = "PICKUP_" + orderEntity.getId();

        } else {
            pickupName = storeEntity.getName();
            pickupPhoneNumber = storeEntity.getPhone();
            pickupAddress = deliveryMapper.toBaseDeliveryAddressRequestDto(storeEntity.getAddress());
            pickupNotesSb = new StringBuilder();
            appendUnitNumberAndBuzzer(pickupNotesSb, storeEntity.getAddress().getBuzzer(),
                    storeEntity.getAddress().getBuzzer(), storeEntity);
            appendOrderNumber(pickupNotesSb, orderEntity.getOrderNumber(), storeEntity);
            pickupNotes = pickupNotesSb.toString();
            dropOffName = customerName;
            dropOffPhoneNumber = customerEntity.getPhone();
            dropOffAddress = deliveryMapper.toBaseDeliveryAddressRequestDto(customerEntity.getAddress());
            dropOffNotesSb = new StringBuilder();
            appendUnitNumberAndBuzzer(dropOffNotesSb, customerEntity.getAddress().getBuzzer(),
                    customerEntity.getAddress().getUnit(), storeEntity);
            dropOffNotes = dropOffNotesSb.toString();
            undeliverableAction = "leave_at_door";
            externalId = "DELIVERY_" + orderEntity.getId();
        }
        DeliveryRequestDTO deliveryRequestDTO = new DeliveryRequestDTO();
        deliveryRequestDTO.setPickupName(pickupName);
        deliveryRequestDTO.setPickupPhoneNumber(pickupPhoneNumber);
        deliveryRequestDTO.setPickupAddress(pickupAddress);
        deliveryRequestDTO.setPickupNotes(pickupNotes);
        deliveryRequestDTO.setDropOffName(dropOffName);
        deliveryRequestDTO.setDropOffPhoneNumber(dropOffPhoneNumber);
        deliveryRequestDTO.setDropOffAddress(dropOffAddress);
        deliveryRequestDTO.setDropOffNotes(dropOffNotes);
        deliveryRequestDTO.setUndeliverableAction(undeliverableAction);
        deliveryRequestDTO.setExternalId(externalId);
        if (isPickingUpFromCustomer) {
            deliveryRequestDTO.setPickupReadyAt(CalendarUtil.convertUtcDateToRFC3339Timestamp(
                    deliveryEntity.getScheduledDateTime(), storeEntity.getTimeZone()));
        } else {
            deliveryRequestDTO.setDropOffReadyAt(CalendarUtil.convertUtcDateToRFC3339Timestamp(
                    deliveryEntity.getScheduledDateTime(), storeEntity.getTimeZone()));
        }
        DeliveryManifestItem deliveryManifestItem = new DeliveryManifestItem();
        if (LocaleEnum.FR_CA.getCode().equalsIgnoreCase(storeEntity.getLocale())) {
            deliveryManifestItem.setName("Linge emballé");
        } else {
            deliveryManifestItem.setName("Bagged Laundry");
        }
        deliveryManifestItem.setQuantity(deliveryEntity.getPackageCount());
        deliveryManifestItem.setSize(deliveryEntity.getPackageSize().toLowerCase());
        deliveryRequestDTO.setManifestItems(List.of(deliveryManifestItem));
        return deliveryRequestDTO;
    }

    private void appendUnitNumberAndBuzzer(StringBuilder input, String buzzer, String unit, StoreEntity storeEntity) {
        if (buzzer != null && !buzzer.isBlank()) {
            if (LocaleEnum.FR_CA.getCode().equals(storeEntity.getLocale())) {
                input.append("Interphone: ").append(buzzer);
            } else {
                input.append("Intercom/Buzzer: ").append(buzzer);
            }
        }
        if (unit != null && !unit.isBlank()) {
            if (!input.isEmpty()) {
                input.append(" - ");
            }
            input.append("Apt.: ").append(unit);
        }
    }

    private void appendOrderNumber(StringBuilder input, String orderNumber, StoreEntity storeEntity) {
        if (!input.isEmpty()) {
            input.append(" - ");
        }
        if (LocaleEnum.FR_CA.getCode().equals(storeEntity.getLocale())) {
            input.append("Numéro de commande : ");
        } else {
            input.append("Order Number: ");
        }
        input.append(orderNumber);
        if (LocaleEnum.FR_CA.getCode().equals(storeEntity.getLocale())) {
            input.append(" (Veuillez indiquer le numéro de commande à la réception)");
        } else {
            input.append(" (Please mention the order number to the receptionist)");
        }

    }
}
