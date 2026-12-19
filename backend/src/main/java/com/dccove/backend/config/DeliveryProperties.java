package com.dccove.backend.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
@ConfigurationProperties(prefix = "delivery")
@Data
public class DeliveryProperties {
    private Map<String, List<String>> regions = new HashMap<>();
}
