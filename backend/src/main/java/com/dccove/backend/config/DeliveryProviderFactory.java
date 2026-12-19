package com.dccove.backend.config;

import com.dccove.backend.client.DoorDashClient;
import com.dccove.backend.client.UberClient;
import com.dccove.backend.constant.DeliveryProviderEnum;
import com.dccove.backend.helper.OrderHelper;
import com.dccove.backend.mapper.DeliveryMapper;
import com.dccove.backend.service.DeliveryProviderService;
import com.dccove.backend.service.impl.DoorDashDeliveryProviderServiceImpl;
import com.dccove.backend.service.impl.UberDeliveryProviderServiceImpl;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.HashMap;
import java.util.Map;

@Configuration
public class DeliveryProviderFactory {

    @Bean
    public Map<String, DeliveryProviderService> providerServices(
            Map<String, UberClient> uberClients,
            UberAccountsProperties uberProps,
            Map<String, DoorDashClient> doorDashClients,
            DoorDashAccountsProperties ddProps,
            DeliveryMapper deliveryMapper,
            OrderHelper orderHelper) {

        Map<String, DeliveryProviderService> services = new HashMap<>();

        // Uber services
        uberClients.forEach((region, client) -> {
            UberAccountsProperties.Account uberAccountProperties = uberProps.getAccounts().get(region);
            int priority = uberAccountProperties.getPriority();
            String accountId = uberAccountProperties.getCustomerId();
            String webhookSecret = uberAccountProperties.getWebhookSecret();
            services.put(DeliveryProviderEnum.UBER.name() + "_" + region,
                    new UberDeliveryProviderServiceImpl(DeliveryProviderEnum.UBER.name() + "_" + region,
                            client, priority, deliveryMapper, accountId, webhookSecret, orderHelper));
        });

        // DoorDash services
        doorDashClients.forEach((region, client) -> {
            DoorDashAccountsProperties.Account doorDashAccountProperties = ddProps.getAccounts().get(region);
            int priority = doorDashAccountProperties.getPriority();
            String accountId = doorDashAccountProperties.getDeveloperId();
            String webhookSecret = doorDashAccountProperties.getWebhookSecret();
            services.put(DeliveryProviderEnum.DOORDASH.name() + "_" + region,
                    new DoorDashDeliveryProviderServiceImpl(DeliveryProviderEnum.DOORDASH.name() + "_" + region,
                            client, priority, deliveryMapper, accountId, webhookSecret, orderHelper));
        });

        return services;
    }

}

