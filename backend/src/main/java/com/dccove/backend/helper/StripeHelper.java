package com.dccove.backend.helper;

import com.dccove.backend.config.StripeClientFactory;
import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.constant.PaymentReasonEnum;
import com.dccove.backend.entity.OrderEntity;
import com.dccove.backend.entity.StoreEntity;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.util.MonetaryUtil;
import com.stripe.StripeClient;
import com.stripe.exception.StripeException;
import com.stripe.model.Account;
import com.stripe.model.PaymentIntent;
import com.stripe.model.Refund;
import com.stripe.model.Transfer;
import com.stripe.net.RequestOptions;
import com.stripe.param.AccountCreateParams;
import com.stripe.param.PaymentIntentCreateParams;
import com.stripe.param.RefundCreateParams;
import com.stripe.param.TransferCreateParams;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Objects;
import java.util.Optional;

@Component
@Slf4j
public class StripeHelper {

    private final StripeClientFactory stripeClientFactory;
    private final SupportedCountriesHelper supportedCountriesHelper;

    public StripeHelper(StripeClientFactory stripeClientFactory,
                        SupportedCountriesHelper supportedCountriesHelper) {
        this.stripeClientFactory = stripeClientFactory;
        this.supportedCountriesHelper = supportedCountriesHelper;
    }

    public PaymentIntent createStripePaymentIntent(Long totalAmountInCents, String currency, String region) {
        try {
            StripeClient client = stripeClientFactory.getClient(region);
            PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                    .setAmount(totalAmountInCents)
                    .setCurrency(currency)
                    .putMetadata("stripe_account_region", region)
                    .addPaymentMethodType("card")
                    .build();
            return client.paymentIntents().create(params);
        } catch (Exception exception) {
            log.error("Failed to create Stripe payment intent, region={}", region, exception);
            throw new ApiException(ExceptionErrorCode.STRIPE_PAYMENT_INTENT_ERROR.getCode(),
                    ExceptionErrorCode.STRIPE_PAYMENT_INTENT_ERROR.getMessage());
        }
    }

    public Transfer createStripeTransfer(OrderEntity orderEntity) {
        try {
            String region = supportedCountriesHelper.getRegionCode(orderEntity.getStore().getAddress().getCountry());
            StripeClient client = stripeClientFactory.getClient(region);
            String connectedAccountId = Optional.ofNullable(orderEntity.getStore())
                    .map(StoreEntity::getStripeConnectedAccountId)
                    .orElseThrow(() -> new ApiException(
                            ExceptionErrorCode.MISSING_STRIPE_ACCOUNT.getCode(),
                            ExceptionErrorCode.MISSING_STRIPE_ACCOUNT.getMessage()
                    ));
            Long transferTotalAmountInCents = MonetaryUtil.convertToCents(orderEntity.getStorePayout());
            TransferCreateParams params = TransferCreateParams.builder()
                    .setAmount(transferTotalAmountInCents)
                    .setCurrency(orderEntity.getCurrency())
                    .setDestination(connectedAccountId)
                    .putMetadata("Order Id ", orderEntity.getId())
                    .putMetadata("Order Number ", orderEntity.getOrderNumber())
                    .build();

            RequestOptions options = RequestOptions.builder().setIdempotencyKey("order_transfer_" + orderEntity.getId()).build();
            return client.transfers().create(params, options);
        } catch (Exception exception) {
            log.error("Failed to create Stripe transfer for order: {}", orderEntity.getId(), exception);
            return null;
        }
    }

    public Transfer getTransfer(String transferId, String region) {
        try {
            StripeClient client = stripeClientFactory.getClient(region);
            return client.transfers().retrieve(transferId);
        } catch (Exception exception) {
            log.error("Failed to get Stripe transfer for transfer ID: {}, region: {}", transferId, region, exception);
            throw new ApiException(ExceptionErrorCode.SOMETHING_WENT_WRONG.getCode(),
                    ExceptionErrorCode.SOMETHING_WENT_WRONG.getMessage());
        }

    }

    public void createStripeFullRefund(OrderEntity orderEntity) {
        createStripeRefund(orderEntity, null);
    }

    public void createStripePartialRefund(OrderEntity orderEntity, BigDecimal refundAmount) {
        createStripeRefund(orderEntity, MonetaryUtil.convertToCents(refundAmount));
    }

    private void createStripeRefund(OrderEntity orderEntity, Long refundAmountInCents) {
        try {
            String region = supportedCountriesHelper.getRegionCode(orderEntity.getStore().getAddress().getCountry());
            StripeClient client = stripeClientFactory.getClient(region);
            String paymentIntentId = Objects.requireNonNull(orderEntity.getPayments())
                    .stream()
                    .filter(Objects::nonNull)
                    .filter(payment -> PaymentReasonEnum.ONLINE_ORDER_PAYMENT.name()
                            .equals(payment.getPaymentReason()))
                    .map(payment -> Objects.requireNonNull(payment.getPaymentId()))
                    .findFirst()
                    .orElseThrow(() -> new ApiException(ExceptionErrorCode.STRIPE_REFUND_ERROR.getCode(),
                            ExceptionErrorCode.STRIPE_REFUND_ERROR.getMessage() + "No payment found with reason ONLINE_ORDER_PAYMENT"));
            RefundCreateParams.Builder paramsBuilder = RefundCreateParams.builder()
                    .setPaymentIntent(paymentIntentId)
                    .putMetadata("Order ID", String.valueOf(orderEntity.getId()))
                    .putMetadata("Order Number", orderEntity.getOrderNumber());
            if (refundAmountInCents != null) {
                paramsBuilder.setAmount(refundAmountInCents);
            }
            String idempotencyKey = String.format("refund-order-%s", orderEntity.getId());
            Refund refund = client.refunds().create(
                    paramsBuilder.build(),
                    RequestOptions.builder()
                            .setIdempotencyKey(idempotencyKey)
                            .build()
            );
            if (refund == null) {
                log.error("Failed to create Stripe refund for order: {}", orderEntity.getId());
                throw new ApiException(ExceptionErrorCode.STRIPE_REFUND_ERROR.getCode(),
                        ExceptionErrorCode.STRIPE_REFUND_ERROR.getMessage()
                );
            }
        } catch (Exception exception) {
            log.error("Failed to create Stripe refund for order: {}", orderEntity.getId(), exception);
            throw new ApiException(ExceptionErrorCode.STRIPE_REFUND_ERROR.getCode(),
                    ExceptionErrorCode.STRIPE_REFUND_ERROR.getMessage());
        }

    }

    public String createStripeConnectedAccount(StoreEntity storeEntity, String email, String countryCode, String regionCode) {
        try {
            StripeClient client = stripeClientFactory.getClient(regionCode);
            AccountCreateParams accountParams = AccountCreateParams.builder()
                    .setType(AccountCreateParams.Type.CUSTOM)
                    .setCountry(countryCode)
                    .setEmail(email)
                    .setBusinessProfile(
                            AccountCreateParams.BusinessProfile.builder()
                                    .setSupportPhone(storeEntity.getPhone())
                                    .setSupportEmail(email)
                                    .setSupportAddress(
                                            AccountCreateParams.BusinessProfile.SupportAddress.builder()
                                                    .setLine1(storeEntity.getAddress().getStreetAddress())
                                                    .setLine2("")
                                                    .setCity(storeEntity.getAddress().getCity())
                                                    .setState(storeEntity.getAddress().getState())
                                                    .setPostalCode(storeEntity.getAddress().getPostalCode())
                                                    .setCountry(countryCode)
                                                    .build()
                                    )
                                    .build()
                    )
                    .setCapabilities(
                            AccountCreateParams.Capabilities.builder()
                                    .setCardPayments(
                                            AccountCreateParams.Capabilities.CardPayments.builder()
                                                    .setRequested(true)
                                                    .build()
                                    )
                                    .setTransfers(
                                            AccountCreateParams.Capabilities.Transfers.builder()
                                                    .setRequested(true)
                                                    .build()
                                    )
                                    .build()
                    )
                    .build();
            Account account = client.accounts().create(accountParams);
            return account.getId();
        } catch (Exception exception) {
            log.error("Failed to create Stripe connected account for store: {}", storeEntity.getName(), exception);
            throw new ApiException(ExceptionErrorCode.STRIPE_CONNECTED_ACCOUNT_CREATION_ERROR.getCode(),
                    ExceptionErrorCode.STRIPE_CONNECTED_ACCOUNT_CREATION_ERROR.getMessage());
        }
    }

    public Boolean checkIfStoreHasCompletedStripeFinancials(StoreEntity storeEntity) {
        try {
            String region = supportedCountriesHelper.getRegionCode(
                    storeEntity.getAddress().getCountry());
            StripeClient client = stripeClientFactory.getClient(region);
            Account account = client.accounts().retrieve(storeEntity.getStripeConnectedAccountId());
            return Boolean.TRUE.equals(account.getPayoutsEnabled());
        } catch (Exception exception) {
            log.error("Failed to check if store has completed Stripe financials, store ID: {}", storeEntity.getId(), exception);
            return Boolean.FALSE;
        }
    }

}
