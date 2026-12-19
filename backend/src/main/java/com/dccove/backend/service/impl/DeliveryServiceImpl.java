package com.dccove.backend.service.impl;

import com.dccove.backend.config.DeliveryProperties;
import com.dccove.backend.constant.DeliveryProviderEnum;
import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.dto.client.*;
import com.dccove.backend.dto.client.doordash.DoorDashWebhookDTO;
import com.dccove.backend.dto.client.uber.UberWebhookDTO;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.service.DeliveryService;
import com.dccove.backend.service.DeliveryProviderService;
import com.dccove.backend.util.JsonUtil;
import com.stripe.exception.StripeException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;

import static com.dccove.backend.constant.AppConstants.ACCOUNT_ID_PREFIX;

@Service
@Slf4j
public class DeliveryServiceImpl implements DeliveryService {

    private final Map<String, List<DeliveryProviderService>> providersByRegionMap;
    private final Map<String, DeliveryProviderService> providersByAccountIdMap;

    public DeliveryServiceImpl(Map<String, DeliveryProviderService> providers, DeliveryProperties deliveryProperties) {
        if (providers == null || providers.isEmpty()) {
            throw new IllegalStateException("No provider services configured!");
        }
        Map<String, List<DeliveryProviderService>> tempRegionProviders = new HashMap<>();
        Map<String, DeliveryProviderService> tempProvidersByAccountMap = new HashMap<>();
        for (Map.Entry<String, List<String>> entry : deliveryProperties.getRegions().entrySet()) {
            String region = entry.getKey();
            List<String> providerKeys = entry.getValue();
            if (providerKeys == null || providerKeys.isEmpty()) {
                throw new IllegalStateException("Region " + region + " has no providers configured!");
            }
            List<DeliveryProviderService> regionServices = new ArrayList<>();
            for (String key : providerKeys) {
                DeliveryProviderService deliveryProviderService = providers.get(key);
                if (deliveryProviderService == null) {
                    throw new IllegalStateException(
                            String.format("Provider '%s' configured for region '%s' does not exist!", key, region));
                }
                if (deliveryProviderService.getPriority() <= 0) {
                    throw new IllegalStateException(String.format("Provider '%s' in region '%s' has invalid priority: %d",
                                    key, region, deliveryProviderService.getPriority()));
                }
                regionServices.add(deliveryProviderService);
                String deliveryProviderAccountId = deliveryProviderService.getAccountId();
                if (!tempProvidersByAccountMap.containsKey(deliveryProviderAccountId)) {
                    tempProvidersByAccountMap.put(deliveryProviderAccountId, deliveryProviderService);
                }
                /*else {
                    throw new IllegalStateException(
                            String.format("Duplicate account IDs. Delivery service provider with account id:" +
                                    " '%s' already exist!", deliveryProviderAccountId));
                }*/
            }
            // Sort providers by priority ascending
            regionServices.sort(Comparator.comparingInt(DeliveryProviderService::getPriority));
            tempRegionProviders.put(region, Collections.unmodifiableList(regionServices));
        }
        this.providersByRegionMap = Collections.unmodifiableMap(tempRegionProviders);
        this.providersByAccountIdMap = Collections.unmodifiableMap(tempProvidersByAccountMap);
        log.info("DeliveryService initialized with regions: {}", providersByRegionMap.keySet());
    }

    @Override
    public DeliveryQuoteResponseDTO getQuote(DeliveryQuoteRequestDTO request) {
        List<DeliveryProviderService> providers = providersByRegionMap.get(request.getRegionCode());
        DeliveryQuoteResponseDTO result = null;
        if (providers != null && !providers.isEmpty()) {
            for (DeliveryProviderService provider : providers) {
                try {
                    result = provider.getQuote(request);
                    if (result != null && result.getCost() != null) {
                        break;
                    }
                } catch (Exception ex) {
                    log.warn("Provider {}, failed: {}", provider.getProviderKey(), ex.getMessage(), ex);
                }
            }
        }
        return result;
    }

    @Override
    public DeliveryResponseDTO createDelivery(DeliveryRequestDTO request) {
        List<DeliveryProviderService> providers = providersByRegionMap.get(request.getRegionCode());
        DeliveryResponseDTO result = null;
        if (providers != null && !providers.isEmpty()) {
            for (DeliveryProviderService provider : providers) {
                try {
                    result = provider.createDelivery(request);
                    if (result != null && result.getTrackingUrl() != null) {
                        break;
                    }
                } catch (Exception ex) {
                    log.info("Provider {}, failed: {}", provider.getProviderKey(), ex.getMessage(), ex);
                }
            }
        }
        return result;
    }

    @Override
    public void handleWebhook(String deliveryProviderName, String rawPayload, Map<String, String> headers) {
        String deliveryProviderAccountId = getDeliveryProviderAccountId(deliveryProviderName, rawPayload);
        DeliveryProviderService deliveryProviderService = providersByAccountIdMap.get(deliveryProviderAccountId);
        if (deliveryProviderService == null) {
            throwIllegalArgumentForDeliveryProvider(deliveryProviderName);
        }
        deliveryProviderService.handleWebhook(rawPayload, headers);
    }

    private String getDeliveryProviderAccountId(String deliveryProviderName, String rawPayload) {
        DeliveryProviderEnum deliveryProviderEnum = null;
        String result = null;
        try {
            deliveryProviderEnum = DeliveryProviderEnum.valueOf(deliveryProviderName);
        } catch (IllegalArgumentException e) {
            throwIllegalArgumentForDeliveryProvider(deliveryProviderName);
        }
        switch (deliveryProviderEnum) {
            case UBER -> {
                UberWebhookDTO uberWebhookDTO = JsonUtil.fromJson(rawPayload, UberWebhookDTO.class);
                if (uberWebhookDTO != null) {
                    result = uberWebhookDTO.getAccountId();
                }
            }
            case DOORDASH -> {
                DoorDashWebhookDTO doorDashWebhookDTO = JsonUtil.fromJson(rawPayload, DoorDashWebhookDTO.class);
                if (doorDashWebhookDTO != null) {
                    String externalDeliveryId = doorDashWebhookDTO.getExternalDeliveryId();
                    String accountId = null;
                    String accountIdPrefix = ACCOUNT_ID_PREFIX;
                    int accountIndex = externalDeliveryId.indexOf(accountIdPrefix);
                    if (accountIndex >= 0) {
                        accountId = externalDeliveryId.substring(accountIndex + accountIdPrefix.length());
                    }
                    result = accountId;
                }

            }
            default -> throwIllegalArgumentForDeliveryProvider(deliveryProviderName);
        }
        if (result == null) {
            throwIllegalArgumentForDeliveryProvider(deliveryProviderName);
        }
        return result;
    }

    private void throwIllegalArgumentForDeliveryProvider(String deliveryProviderName) throws ApiException {
        throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() + " - Error During Processing the Webhook for : " + deliveryProviderName);

    }

}
