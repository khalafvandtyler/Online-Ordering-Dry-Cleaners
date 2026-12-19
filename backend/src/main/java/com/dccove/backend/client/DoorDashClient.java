package com.dccove.backend.client;

import com.dccove.backend.dto.client.doordash.DoorDashDeliveryQuoteRequest;
import com.dccove.backend.dto.client.doordash.DoorDashDeliveryQuoteResponse;
import com.dccove.backend.dto.client.doordash.DoorDashDeliveryRequest;
import com.dccove.backend.dto.client.doordash.DoorDashDeliveryResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.time.Duration;

import static com.dccove.backend.constant.AppConstants.ACCOUNT_ID_PREFIX;

@Slf4j
public class DoorDashClient {

    private final WebClient webClient;
    private final String developerId;

    public DoorDashClient(WebClient webClient,
                          String developerId) {
        this.webClient = webClient;
        this.developerId = developerId;
    }

    public DoorDashDeliveryQuoteResponse getQuote(DoorDashDeliveryQuoteRequest request) {
        return webClient.post()
                .uri("/drive/v2/quotes")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(request)
                .retrieve()
                .onStatus(HttpStatusCode::isError, response ->
                        response.bodyToMono(String.class)
                                .flatMap(body -> {
                                    log.error("DoorDash Quote API Error {}: {}", response.statusCode(), body);
                                    return Mono.error(new RuntimeException("DoorDash Quote Failed: " + body));
                                })
                )
                .bodyToMono(DoorDashDeliveryQuoteResponse.class)
                .timeout(Duration.ofSeconds(15))
                .block();
    }

    public DoorDashDeliveryResponse createDelivery(DoorDashDeliveryRequest request) {
        request.setExternalId(request.getExternalId() + ACCOUNT_ID_PREFIX + developerId);
        request.setUndeliverableAction("return_to_pickup");
        return webClient.post()
                .uri("/drive/v2/deliveries")
                .bodyValue(request)
                .retrieve()
                .onStatus(HttpStatusCode::isError, response ->
                        response.bodyToMono(String.class)
                                .flatMap(body -> {
                                    log.error("DoorDash Delivery API Error {}: {}", response.statusCode(), body);
                                    return Mono.error(new RuntimeException("DoorDash Delivery Failed: " + body));
                                })
                )
                .bodyToMono(DoorDashDeliveryResponse.class)
                .timeout(Duration.ofSeconds(15))
                .block();
    }

}
