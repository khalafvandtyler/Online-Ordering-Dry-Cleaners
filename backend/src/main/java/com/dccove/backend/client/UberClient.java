package com.dccove.backend.client;

import com.dccove.backend.dto.client.uber.UberDeliveryQuoteRequest;
import com.dccove.backend.dto.client.uber.UberDeliveryQuoteResponse;
import com.dccove.backend.dto.client.uber.UberDeliveryRequest;
import com.dccove.backend.dto.client.uber.UberDeliveryResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatusCode;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.time.Duration;

@Slf4j
public class UberClient {

    private final WebClient webClient;
    private final String customerId;

    public UberClient(WebClient webClient, String customerId) {
        this.webClient = webClient;
        this.customerId = customerId;
    }

    public UberDeliveryQuoteResponse getQuote(UberDeliveryQuoteRequest request) {
        return webClient.post()
                .uri("/customers/{customerId}/delivery_quotes", customerId)
                .bodyValue(request)
                .retrieve()
                .onStatus(HttpStatusCode::isError, response ->
                        response.bodyToMono(String.class)
                                .flatMap(body -> {
                                    log.error("Uber Quote API Error {}: {}", response.statusCode(), body);
                                    return Mono.error(new RuntimeException("Uber Quote Failed: " + body));
                                })
                )
                .bodyToMono(UberDeliveryQuoteResponse.class)
                .timeout(Duration.ofSeconds(15))
                .block();
    }

    public UberDeliveryResponse createDelivery(UberDeliveryRequest request) {
        return webClient.post()
                .uri("/customers/{customerId}/deliveries", customerId)
                .bodyValue(request)
                .retrieve()
                .onStatus(HttpStatusCode::isError, response ->
                        response.bodyToMono(String.class)
                                .flatMap(body -> {
                                    log.error("Uber Delivery API Error {}: {}", response.statusCode(), body);
                                    return Mono.error(new RuntimeException("Uber Delivery Failed: " + body));
                                })
                )
                .bodyToMono(UberDeliveryResponse.class)
                .timeout(Duration.ofSeconds(15))
                .block();
    }

}
