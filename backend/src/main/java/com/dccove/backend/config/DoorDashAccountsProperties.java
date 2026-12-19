package com.dccove.backend.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

@Component
@ConfigurationProperties(prefix = "doordash")
@Data
public class DoorDashAccountsProperties {

    private Map<String, Account> accounts = new HashMap<>();

    @Data
    public static class Account {
        private int priority;
        private String developerId;
        private String keyId;
        private String signingSecret;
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

