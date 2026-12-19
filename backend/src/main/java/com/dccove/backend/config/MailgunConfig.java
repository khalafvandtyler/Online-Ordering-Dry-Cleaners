package com.dccove.backend.config;

import com.mailgun.client.MailgunClient;
import com.mailgun.api.v3.MailgunMessagesApi;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@RequiredArgsConstructor
@EnableConfigurationProperties(MailgunProperties.class)
public class MailgunConfig {

    private final MailgunProperties mailgunProperties;

    @Bean
    public MailgunMessagesApi mailgunMessagesApi() {
        return MailgunClient
                .config(mailgunProperties.getApiKey())
                .createApi(MailgunMessagesApi.class);
    }
}