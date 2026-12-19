package com.dccove.backend.service.impl;

import com.dccove.backend.client.DoorDashClient;
import com.dccove.backend.constant.DoorDashStatusEnum;
import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.constant.OrderStatusEnum;
import com.dccove.backend.dto.client.DeliveryQuoteRequestDTO;
import com.dccove.backend.dto.client.DeliveryQuoteResponseDTO;
import com.dccove.backend.dto.client.DeliveryRequestDTO;
import com.dccove.backend.dto.client.DeliveryResponseDTO;
import com.dccove.backend.dto.client.doordash.*;
import com.dccove.backend.entity.OrderEntity;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.helper.OrderHelper;
import com.dccove.backend.mapper.DeliveryMapper;
import com.dccove.backend.service.DeliveryProviderService;
import com.dccove.backend.util.JsonUtil;
import com.stripe.exception.StripeException;
import lombok.extern.slf4j.Slf4j;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Map;
import java.util.UUID;

import static com.dccove.backend.constant.AppConstants.ACCOUNT_ID_PREFIX;

@Slf4j
public class DoorDashDeliveryProviderServiceImpl implements DeliveryProviderService {

    private final String providerKey;
    private final DoorDashClient doorDashClient;
    private final int priority;
    private final DeliveryMapper deliveryMapper;
    private final String accountId;
    private final String webhookSecret;
    private final OrderHelper orderHelper;

    public DoorDashDeliveryProviderServiceImpl(String providerKey, DoorDashClient doorDashClient, int priority,
                                               DeliveryMapper deliveryMapper, String accountId, String webhookSecret,
                                               OrderHelper orderHelper) {
        this.providerKey = providerKey;
        this.doorDashClient = doorDashClient;
        this.priority = priority;
        this.deliveryMapper = deliveryMapper;
        this.accountId = accountId;
        this.webhookSecret = webhookSecret;
        this.orderHelper = orderHelper;
    }

    @Override
    public String getProviderKey() { return providerKey; }

    @Override
    public int getPriority() { return priority; }

    @Override
    public String getAccountId() {
        return accountId;
    }

    @Override
    public DeliveryQuoteResponseDTO getQuote(DeliveryQuoteRequestDTO deliveryQuoteRequestDTO) {
        DoorDashDeliveryQuoteRequest doorDashDeliveryQuoteRequest = deliveryMapper.toDoorDashDeliveryQuoteRequestDto(deliveryQuoteRequestDTO);
        doorDashDeliveryQuoteRequest.setExternalId("Doordash-Quote-" + UUID.randomUUID());
        DoorDashDeliveryQuoteResponse doorDashDeliveryQuoteResponse = doorDashClient.getQuote(doorDashDeliveryQuoteRequest);
        DeliveryQuoteResponseDTO deliveryQuoteResponseDTO = deliveryMapper.toDeliveryQuoteResponseDto(doorDashDeliveryQuoteResponse);
        deliveryQuoteResponseDTO.setProviderName(providerKey);
        return deliveryQuoteResponseDTO;
    }

    @Override
    public DeliveryResponseDTO createDelivery(DeliveryRequestDTO deliveryRequestDTO) {
        DoorDashDeliveryRequest doorDashDeliveryRequest = deliveryMapper.toDoorDashDeliveryRequestDto(deliveryRequestDTO);
        DoorDashDeliveryResponse doorDashDeliveryResponse = doorDashClient.createDelivery(doorDashDeliveryRequest);
        DeliveryResponseDTO deliveryResponseDTO = deliveryMapper.toDeliveryResponseDto(doorDashDeliveryResponse);
        deliveryResponseDTO.setProviderName(providerKey);
        return deliveryResponseDTO;
    }

    @Override
    public void handleWebhook(String rawPayload, Map<String, String> headers) {
        String authorization = headers.getOrDefault("Authorization", "");
        if (!verifyWebhookAuthorization(authorization, webhookSecret)) {
            log.info("Invalid Authorization. Rejecting DoorDash Webhook");
            return;
        }
        // Deserialize JSON payload
        DoorDashWebhookDTO doorDashWebhookDTO = JsonUtil.fromJson(rawPayload, DoorDashWebhookDTO.class);
        if (doorDashWebhookDTO == null) {
            log.info("Deserialization Failed for DoorDash Webhook");
            return;
        }
        processDeliveryStatusWebhook(doorDashWebhookDTO);
    }

    public boolean verifyWebhookAuthorization(String receivedAuthorization, String webhookSecret) {
        return MessageDigest.isEqual(webhookSecret.getBytes(StandardCharsets.UTF_8),
                receivedAuthorization.getBytes(StandardCharsets.UTF_8)
        );
    }

    public void processDeliveryStatusWebhook(DoorDashWebhookDTO doorDashWebhookDTO) {
        String externalId = doorDashWebhookDTO.getExternalDeliveryId();
        if (externalId == null) {
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() + " Uber Webhook, Order Id is Null");
        }
        if (doorDashWebhookDTO.getStatus() == null) {
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() +
                            " Uber Webhook, Status is Null, External Order Id: " + externalId);
        }
        String orderId = "";
        boolean isPickupTrip;
        String PICKUP_PREFIX = "PICKUP_";
        String DELIVERY_PREFIX = "DELIVERY_";
        if (externalId.regionMatches(true, 0, PICKUP_PREFIX, 0, PICKUP_PREFIX.length())) {
            orderId = externalId.substring(PICKUP_PREFIX.length());
            isPickupTrip = true;
        } else if (externalId.regionMatches(true, 0, DELIVERY_PREFIX, 0, DELIVERY_PREFIX.length())) {
            orderId = externalId.substring(DELIVERY_PREFIX.length());
            isPickupTrip = false;
        } else {
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() + " Uber Webhook - Invalid Order Id Prefix");
        }
        // Remove optional account suffix.
        int accountIdIndex = orderId.indexOf(ACCOUNT_ID_PREFIX);
        if (accountIdIndex >= 0) {
            orderId = orderId.substring(0, accountIdIndex);
        }
        OrderEntity orderEntity = orderHelper.fetchOrderEntity(orderId);
        handleDoorDashOrderStatus(orderEntity, doorDashWebhookDTO.getStatus().toUpperCase(), isPickupTrip);
    }

    private void handleDoorDashOrderStatus(OrderEntity orderEntity, String status, boolean isPickupTrip) {
        DoorDashStatusEnum doorDashStatus;
        try {
            doorDashStatus = DoorDashStatusEnum.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            log.warn("Unhandled Uber status: {}", status);
            return;
        }
        String orderStatus = switch (doorDashStatus) {
            case DASHER_CONFIRMED -> confirmationStatus(isPickupTrip);
            case DASHER_ENROUTE_TO_PICKUP -> pickupStatus(isPickupTrip);
            case DASHER_CONFIRMED_PICKUP_ARRIVAL -> pickupOneMinuteAwayStatus(isPickupTrip);
            case DASHER_PICKED_UP -> pickupCompleteStatus(isPickupTrip);
            case DASHER_ENROUTE_TO_DROPOFF -> dropoffStatus(isPickupTrip);
            case DASHER_CONFIRMED_DROPOFF_ARRIVAL -> deliveryOneMinuteAwayStatus(isPickupTrip);
            case DASHER_DROPPED_OFF -> deliveredStatus(isPickupTrip);
            case DELIVERY_RETURNED -> returnedStatus(isPickupTrip);
            case DELIVERY_CANCELLED -> canceledStatus(isPickupTrip);
        };
        orderHelper.checkIfOrderIsDeliveredToStoreAndSendEmail(orderEntity, orderStatus);
        orderHelper.saveAndUpdateWebsocket(orderEntity, orderStatus);
    }

    private String confirmationStatus(boolean isPickupTrip) {
        return isPickupTrip
                ? OrderStatusEnum.PICKUP_FROM_CUSTOMER_CREATED.name()
                : OrderStatusEnum.PICKUP_FROM_STORE_CREATED.name();
    }

    private String pickupStatus(boolean isPickupTrip) {
        return isPickupTrip
                ? OrderStatusEnum.PICKUP_FROM_CUSTOMER_ON_THE_WAY.name()
                : OrderStatusEnum.PICKUP_FROM_STORE_ON_THE_WAY.name();
    }

    private String pickupOneMinuteAwayStatus(boolean isPickupTrip) {
        return isPickupTrip
                ? OrderStatusEnum.PICKUP_FROM_CUSTOMER_ONE_MINUTE_AWAY.name()
                : OrderStatusEnum.PICKUP_FROM_STORE_ONE_MINUTE_AWAY.name();
    }

    private String deliveryOneMinuteAwayStatus(boolean isPickupTrip) {
        return isPickupTrip
                ? OrderStatusEnum.DELIVERY_TO_STORE_ONE_MINUTE_AWAY.name()
                : OrderStatusEnum.DELIVERY_TO_CUSTOMER_ONE_MINUTE_AWAY.name();
    }

    private String pickupCompleteStatus(boolean isPickupTrip) {
        return isPickupTrip
                ? OrderStatusEnum.PICKUP_FROM_CUSTOMER_COMPLETED.name()
                : OrderStatusEnum.PICKUP_FROM_STORE_COMPLETED.name();
    }

    private String dropoffStatus(boolean isPickupTrip) {
        return isPickupTrip
                ? OrderStatusEnum.DELIVERY_TO_STORE_ON_THE_WAY.name()
                : OrderStatusEnum.DELIVERY_TO_CUSTOMER_ON_THE_WAY.name();
    }

    private String deliveredStatus(boolean isPickupTrip) {
        return isPickupTrip
                ? OrderStatusEnum.DELIVERY_TO_STORE_COMPLETED.name()
                : OrderStatusEnum.DELIVERY_TO_CUSTOMER_COMPLETED.name();
    }

    private String returnedStatus(boolean isPickupTrip) {
        return isPickupTrip
                ? OrderStatusEnum.PICKUP_RETURNED.name()
                : OrderStatusEnum.DELIVERY_RETURNED.name();
    }

    private String canceledStatus(boolean isPickupTrip) {
        return isPickupTrip
                ? OrderStatusEnum.PICKUP_CANCELED.name()
                : OrderStatusEnum.DELIVERY_CANCELED.name();
    }
}

