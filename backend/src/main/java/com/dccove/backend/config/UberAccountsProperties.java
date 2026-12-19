package com.dccove.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;
import lombok.Data;

import java.util.HashMap;
import java.util.Map;

@Component
@ConfigurationProperties(prefix = "uber")
@Data
public class UberAccountsProperties {

    private Map<String, Account> accounts = new HashMap<>();

    @Data
    public static class Account {
        private int priority;
        private String clientId;
        private String clientSecret;
        private String customerId;
        private String authUrl;
        private String apiBaseUrl;
        private String webhookSecret;
        private Timeout timeout = new Timeout();
    }

    @Data
    public static class Timeout {
        private int connect = 3000;
        private int read = 15000;
    }
}
