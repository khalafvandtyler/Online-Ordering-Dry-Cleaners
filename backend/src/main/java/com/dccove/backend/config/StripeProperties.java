package com.dccove.backend.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import java.util.HashMap;
import java.util.Map;

@Getter
@Setter
@Configuration
@ConfigurationProperties(prefix = "stripe")
public class StripeProperties {

    private Map<String, StripeAccount> accounts = new HashMap<>();

    @Getter
    @Setter
    public static class StripeAccount {

        private Api api = new Api();
        private Webhook webhook = new Webhook();

        @Getter
        @Setter
        public static class Api {
            private String secret;
        }

        @Getter
        @Setter
        public static class Webhook {
            private String secret;
        }
    }
}