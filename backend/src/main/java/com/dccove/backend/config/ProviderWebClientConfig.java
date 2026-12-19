package com.dccove.backend.config;

import com.dccove.backend.client.DoorDashClient;
import com.dccove.backend.client.UberClient;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import io.netty.channel.ChannelOption;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.security.oauth2.client.InMemoryOAuth2AuthorizedClientService;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.client.registration.InMemoryClientRegistrationRepository;
import org.springframework.security.oauth2.client.web.AuthenticatedPrincipalOAuth2AuthorizedClientRepository;
import org.springframework.security.oauth2.client.web.reactive.function.client.ServletOAuth2AuthorizedClientExchangeFilterFunction;
import org.springframework.security.oauth2.core.AuthorizationGrantType;
import org.springframework.web.reactive.function.client.ClientRequest;
import org.springframework.web.reactive.function.client.WebClient;
import io.jsonwebtoken.io.Decoders;
import reactor.netty.http.client.HttpClient;

import java.security.Key;
import java.time.Duration;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.util.HashMap;
import java.util.Map;

@Configuration
public class ProviderWebClientConfig {

    @Bean
    public Map<String, WebClient> uberWebClients(UberAccountsProperties props) {
        Map<String, WebClient> clients = new HashMap<>();

        props.getAccounts().forEach((region, account) -> {
            ClientRegistration reg = ClientRegistration.withRegistrationId("uber-" + region)
                    .tokenUri(account.getAuthUrl())
                    .clientId(account.getClientId())
                    .clientSecret(account.getClientSecret())
                    .authorizationGrantType(AuthorizationGrantType.CLIENT_CREDENTIALS)
                    .scope("eats.deliveries")
                    .build();

            InMemoryClientRegistrationRepository repo = new InMemoryClientRegistrationRepository(reg);
            OAuth2AuthorizedClientService clientService = new InMemoryOAuth2AuthorizedClientService(repo);
            ServletOAuth2AuthorizedClientExchangeFilterFunction oauth =
                    new ServletOAuth2AuthorizedClientExchangeFilterFunction(
                            repo,
                            new AuthenticatedPrincipalOAuth2AuthorizedClientRepository(clientService));
            oauth.setDefaultClientRegistrationId("uber-" + region);

            HttpClient http = HttpClient.create()
                    .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, account.getTimeout().getConnect())
                    .responseTimeout(Duration.ofMillis(account.getTimeout().getRead()));

            WebClient webClient = WebClient.builder()
                    .baseUrl(account.getApiBaseUrl())
                    .filter(oauth)
                    .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                    .clientConnector(new ReactorClientHttpConnector(http))
                    .build();

            clients.put(region, webClient);
        });

        return clients;
    }

    @Bean
    public Map<String, WebClient> doorDashWebClients(DoorDashAccountsProperties props) {

        Map<String, WebClient> clients = new HashMap<>();

        props.getAccounts().forEach((region, account) -> {

            HttpClient http = HttpClient.create()
                    .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, account.getTimeout().getConnect())
                    .responseTimeout(Duration.ofMillis(account.getTimeout().getRead()));

            WebClient webClient = WebClient.builder()
                    .baseUrl(account.getApiBaseUrl())
                    .clientConnector(new ReactorClientHttpConnector(http))
                    .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                    .filter((request, next) -> {
                        String token = generateDoorDashJwt(account);
                        ClientRequest newRequest = ClientRequest.from(request)
                                .headers(headers -> headers.setBearerAuth(token))
                                .build();
                        return next.exchange(newRequest);
                    })
                    .build();

            clients.put(region, webClient);
        });

        return clients;
    }

    @Bean
    public Map<String, UberClient> uberClients(Map<String, WebClient> uberWebClients,
                                               UberAccountsProperties props) {
        Map<String, UberClient> clients = new HashMap<>();
        props.getAccounts().forEach((region, account) -> {
            clients.put(region,
                    new UberClient(
                            uberWebClients.get(region),
                            account.getCustomerId()
                    ));
        });
        return clients;
    }

    @Bean
    public Map<String, DoorDashClient> doorDashClients(Map<String, WebClient> doorDashWebClients,
                                                       DoorDashAccountsProperties props) {
        Map<String, DoorDashClient> clients = new HashMap<>();
        props.getAccounts().forEach((region, account) -> {
            clients.put(region,
                    new DoorDashClient(
                            doorDashWebClients.get(region),
                            account.getDeveloperId()
                    ));
        });
        return clients;
    }

    private String generateDoorDashJwt(DoorDashAccountsProperties.Account account) {
        Map<String, Object> claims = new HashMap<>();
        // Replace the three constants below with the credentials generated from the DoorDash Developer portal
        claims.put("iss", account.getDeveloperId());
        claims.put("kid", account.getKeyId());
        byte[] keyBytes = Decoders.BASE64URL.decode(account.getSigningSecret());
        claims.put("aud", "doordash");
        // Set token expiry to be one minute
        claims.put("exp", ZonedDateTime.now(ZoneOffset.UTC).plusMinutes(5).toEpochSecond());
        claims.put("iat", ZonedDateTime.now(ZoneOffset.UTC).toEpochSecond());
        Key key = Keys.hmacShaKeyFor(keyBytes);
        return Jwts.builder()
                .setHeaderParam("dd-ver", "DD-JWT-V1")
                .setHeaderParam("typ", "JWT")
                .setClaims(claims)
                .signWith(key)
                .compact();
    }
}

/*
import java.time.Duration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;
import org.springframework.security.oauth2.client.web.AuthenticatedPrincipalOAuth2AuthorizedClientRepository;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.client.registration.InMemoryClientRegistrationRepository;
import org.springframework.security.oauth2.core.AuthorizationGrantType;
import org.springframework.security.oauth2.client.web.AuthenticatedPrincipalOAuth2AuthorizedClientRepository;
import org.springframework.security.oauth2.client.web.reactive.function.client.ServletOAuth2AuthorizedClientExchangeFilterFunction;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.context.annotation.Bean;
import org.springframework.security.oauth2.client.InMemoryOAuth2AuthorizedClientService;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;

import io.netty.channel.ChannelOption;
import reactor.netty.http.client.HttpClient;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;

@Configuration
public class UberConfig {

    @Bean
    public ClientRegistrationRepository clientRegistrationRepository(UberProperties props) {
        ClientRegistration reg = ClientRegistration.withRegistrationId("uber")
                .tokenUri(props.getAuthUrl())
                .clientId(props.getClientId())
                .clientSecret(props.getClientSecret())
                .authorizationGrantType(AuthorizationGrantType.CLIENT_CREDENTIALS)
                .scope("eats.deliveries")
                .build();

        return new InMemoryClientRegistrationRepository(reg);
    }

    @Bean
    public OAuth2AuthorizedClientService authorizedClientService(
            ClientRegistrationRepository clients) {
        return new InMemoryOAuth2AuthorizedClientService(clients);
    }

    @Bean
    public WebClient uberWebClient(UberProperties props,
                                   ClientRegistrationRepository clients,
                                   OAuth2AuthorizedClientService clientService) {

        ServletOAuth2AuthorizedClientExchangeFilterFunction oauth =
                new ServletOAuth2AuthorizedClientExchangeFilterFunction(
                        clients,
                        new AuthenticatedPrincipalOAuth2AuthorizedClientRepository(clientService));
        oauth.setDefaultClientRegistrationId("uber");

        HttpClient http = HttpClient.create()
                .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, props.getTimeout().getConnect())
                .responseTimeout(Duration.ofMillis(props.getTimeout().getRead()));

        return WebClient.builder()
                .baseUrl(props.getApiBaseUrl())
                .filter(oauth)
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .clientConnector(new ReactorClientHttpConnector(http))
                .build();
    }
}*/
