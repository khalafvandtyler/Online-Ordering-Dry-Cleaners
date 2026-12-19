package com.dccove.backend.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Getter
@Setter
@ConfigurationProperties(prefix = "mailgun")
public class MailgunProperties {

    private String apiKey;
    private String domain;
}