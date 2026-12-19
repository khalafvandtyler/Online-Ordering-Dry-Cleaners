package com.dccove.backend.config;

import com.stripe.StripeClient;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class StripeClientFactory {

    private final StripeProperties stripeProperties;

    public StripeClient getClient(String region) {
        StripeProperties.StripeAccount account = stripeProperties.getAccounts().get(region);
        if (account == null) {
            throw new RuntimeException("Stripe account not configured for region: " + region);
        }
        return new StripeClient(account.getApi().getSecret());
    }

    public String getWebhookSecret(String region) {
        StripeProperties.StripeAccount account = stripeProperties.getAccounts().get(region);
        if (account == null) {
            throw new RuntimeException("Stripe webhook not configured for region: " + region);
        }
        return account.getWebhook().getSecret();
    }
}
