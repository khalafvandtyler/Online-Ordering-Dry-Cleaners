package com.dccove.backend.service.impl;

import com.dccove.backend.client.UberClient;
import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.constant.OrderStatusEnum;
import com.dccove.backend.constant.UberStatusEnum;
import com.dccove.backend.dto.client.*;
import com.dccove.backend.dto.client.uber.UberDeliveryQuoteRequest;
import com.dccove.backend.dto.client.uber.UberDeliveryQuoteResponse;
import com.dccove.backend.dto.client.uber.UberDeliveryResponse;
import com.dccove.backend.dto.client.uber.UberWebhookDTO;
import com.dccove.backend.entity.OrderEntity;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.helper.OrderHelper;
import com.dccove.backend.mapper.DeliveryMapper;
import com.dccove.backend.service.DeliveryProviderService;
import com.dccove.backend.util.JsonUtil;
import com.stripe.exception.StripeException;
import lombok.extern.slf4j.Slf4j;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import jakarta.xml.bind.DatatypeConverter;
import java.util.Map;

@Slf4j
public class UberDeliveryProviderServiceImpl implements DeliveryProviderService {

    private final String providerKey;
    private final UberClient uberClient;
    private final int priority;
    private final DeliveryMapper deliveryMapper;
    private final String accountId;
    private final String webhookSecret;
    private final OrderHelper orderHelper;

    public UberDeliveryProviderServiceImpl(String providerKey, UberClient uberClient, int priority,
                                           DeliveryMapper deliveryMapper, String accountId, String webhookSecret,
                                           OrderHelper orderHelper) {
        this.providerKey = providerKey;
        this.uberClient = uberClient;
        this.priority = priority;
        this.deliveryMapper = deliveryMapper;
        this.accountId = accountId;
        this.webhookSecret = webhookSecret;
        this.orderHelper = orderHelper;
    }

    @Override
    public String getProviderKey() {
        return providerKey;
    }

    @Override
    public int getPriority() {
        return priority;
    }

    @Override
    public String getAccountId() {
        return accountId;
    }

    @Override
    public DeliveryQuoteResponseDTO getQuote(DeliveryQuoteRequestDTO deliveryQuoteRequestDTO) {
        UberDeliveryQuoteRequest uberDeliveryQuoteRequest = deliveryMapper.toUberQuoteRequestDto(deliveryQuoteRequestDTO);
        UberDeliveryQuoteResponse uberDeliveryQuoteResponse = uberClient.getQuote(uberDeliveryQuoteRequest);
        DeliveryQuoteResponseDTO deliveryQuoteResponseDTO = deliveryMapper.toDeliveryQuoteResponseDto(uberDeliveryQuoteResponse);
        deliveryQuoteResponseDTO.setProviderName(providerKey);
        return deliveryQuoteResponseDTO;
    }

    @Override
    public DeliveryResponseDTO createDelivery(DeliveryRequestDTO deliveryRequestDTO) {
        UberDeliveryResponse uberDeliveryResponse =
                uberClient.createDelivery(deliveryMapper.toUberDeliveryRequestDto(deliveryRequestDTO));
        DeliveryResponseDTO deliveryResponseDTO = deliveryMapper.toDeliveryResponseDto(uberDeliveryResponse);
        deliveryResponseDTO.setProviderName(providerKey);
        return deliveryResponseDTO;
    }

    @Override
    public void handleWebhook(String rawPayload, Map<String, String> headers) {
        String signature = headers.getOrDefault("X-Uber-Signature", "");
        // Verify signature
        boolean valid = verifyWebhookSignature(rawPayload, signature, webhookSecret);
        if (!valid) {
            log.info("Invalid signature. Rejecting Uber Webhook.");
            return;
        }
        // Deserialize JSON payload
        UberWebhookDTO uberWebhookDTO = JsonUtil.fromJson(rawPayload, UberWebhookDTO.class);
        if (uberWebhookDTO == null) {
            log.info("Deserialization Failed for Uber Webhook");
            return;
        }
        if ("event.delivery_status".equals(uberWebhookDTO.getKind())) {
            processDeliveryStatusWebhook(uberWebhookDTO);
        } else {
            log.info("Unhandled Uber Webhook Event Type: kind={}", uberWebhookDTO.getKind());
        }

    }

    public static boolean verifyWebhookSignature(String payload, String receivedSignature, String secret) {
        try {
            Mac hmac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKey = new SecretKeySpec(secret.getBytes("UTF-8"), "HmacSHA256");
            hmac.init(secretKey);
            byte[] hashBytes = hmac.doFinal(payload.getBytes("UTF-8"));
            String calculatedSignature = DatatypeConverter.printHexBinary(hashBytes).toLowerCase();
            return calculatedSignature.equals(receivedSignature);
        } catch (Exception e) {
            return false;
        }
    }

    public void processDeliveryStatusWebhook(UberWebhookDTO uberWebhookDTO) {
        String externalId = uberWebhookDTO.getExternalId();
        if (externalId == null) {
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() + " Uber Webhook, Order Id is Null");
        }
        if (uberWebhookDTO.getStatus() == null) {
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
        OrderEntity orderEntity = orderHelper.fetchOrderEntity(orderId);
        Boolean courierImminentObj = uberWebhookDTO.getCourierImminent();
        boolean isCourierImminent = courierImminentObj != null && courierImminentObj;
        handleUberOrderStatus(orderEntity, uberWebhookDTO.getStatus().toUpperCase(), isPickupTrip, isCourierImminent);
    }

    private void handleUberOrderStatus(OrderEntity orderEntity, String status, boolean isPickupTrip, boolean isCourierImminent) {
        UberStatusEnum uberStatus;
        try {
            uberStatus = UberStatusEnum.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            log.warn("Unhandled Uber status: {}", status);
            return;
        }
        String orderStatus = switch (uberStatus) {
            case PENDING -> pendingStatus(isPickupTrip);
            case PICKUP -> pickupStatus(isPickupTrip, isCourierImminent);
            case PICKUP_COMPLETE -> pickupCompleteStatus(isPickupTrip);
            case DROPOFF -> dropoffStatus(isPickupTrip, isCourierImminent);
            case DELIVERED -> deliveredStatus(isPickupTrip);
            case RETURNED -> returnedStatus(isPickupTrip);
            case CANCELED -> canceledStatus(isPickupTrip);
        };
        orderHelper.checkIfOrderIsDeliveredToStoreAndSendEmail(orderEntity, orderStatus);
        orderHelper.saveAndUpdateWebsocket(orderEntity, orderStatus);
    }

    private String pendingStatus(boolean isPickupTrip) {
        return isPickupTrip
                ? OrderStatusEnum.PICKUP_FROM_CUSTOMER_CREATED.name()
                : OrderStatusEnum.PICKUP_FROM_STORE_CREATED.name();
    }

    private String pickupStatus(boolean isPickupTrip, boolean isCourierImminent) {
        if (isPickupTrip) {
            return isCourierImminent
                    ? OrderStatusEnum.PICKUP_FROM_CUSTOMER_ONE_MINUTE_AWAY.name()
                    : OrderStatusEnum.PICKUP_FROM_CUSTOMER_ON_THE_WAY.name();
        }
        return isCourierImminent
                ? OrderStatusEnum.PICKUP_FROM_STORE_ONE_MINUTE_AWAY.name()
                : OrderStatusEnum.PICKUP_FROM_STORE_ON_THE_WAY.name();
    }

    private String pickupCompleteStatus(boolean isPickupTrip) {
        return isPickupTrip
                ? OrderStatusEnum.PICKUP_FROM_CUSTOMER_COMPLETED.name()
                : OrderStatusEnum.PICKUP_FROM_STORE_COMPLETED.name();
    }

    private String dropoffStatus(boolean isPickupTrip, boolean isCourierImminent) {
        if (isPickupTrip) {
            return isCourierImminent
                    ? OrderStatusEnum.DELIVERY_TO_STORE_ONE_MINUTE_AWAY.name()
                    : OrderStatusEnum.DELIVERY_TO_STORE_ON_THE_WAY.name();
        }
        return isCourierImminent
                ? OrderStatusEnum.DELIVERY_TO_CUSTOMER_ONE_MINUTE_AWAY.name()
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

