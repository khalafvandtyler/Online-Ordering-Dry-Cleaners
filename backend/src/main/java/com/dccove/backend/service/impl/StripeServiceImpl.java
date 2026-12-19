package com.dccove.backend.service.impl;

import com.dccove.backend.config.StripeClientFactory;
import com.dccove.backend.constant.DiscountUsageLimitEnum;
import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.constant.PaymentReasonEnum;
import com.dccove.backend.constant.PaymentStatusEnum;
import com.dccove.backend.dto.request.BaseRequestDTO;
import com.dccove.backend.dto.response.StripeConnectedAccountQueryResponseDTO;
import com.dccove.backend.entity.OrderDiscountEntity;
import com.dccove.backend.entity.OrderEntity;
import com.dccove.backend.entity.PaymentEntity;
import com.dccove.backend.entity.StoreEntity;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.helper.*;
import com.dccove.backend.repository.DiscountRepository;
import com.dccove.backend.repository.OrderRepository;
import com.dccove.backend.repository.PaymentRepository;
import com.dccove.backend.service.StripeService;
import com.stripe.StripeClient;
import com.stripe.model.*;
import com.stripe.param.AccountLinkCreateParams;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
@Slf4j
public class StripeServiceImpl implements StripeService {

    @Value("${dccove.application.url:https://www.dccove.com}")
    private String dccoveApplicationUrl;

    private final PaymentRepository paymentRepository;
    private final DeliveryHelper deliveryHelper;
    private final StripeClientFactory stripeClientFactory;
    private final SupportedCountriesHelper supportedCountriesHelper;
    private final StoreHelper storeHelper;
    private final OrderRepository orderRepository;
    private final DiscountRepository discountRepository;
    private final OrderHelper orderHelper;

    public StripeServiceImpl(PaymentRepository paymentRepository,
                             DeliveryHelper deliveryHelper,
                             StripeClientFactory stripeClientFactory,
                             SupportedCountriesHelper supportedCountriesHelper,
                             StoreHelper storeHelper,
                             OrderRepository orderRepository,
                             DiscountRepository discountRepository,
                             OrderHelper orderHelper) {
        this.paymentRepository = paymentRepository;
        this.deliveryHelper = deliveryHelper;
        this.stripeClientFactory = stripeClientFactory;
        this.supportedCountriesHelper = supportedCountriesHelper;
        this.storeHelper = storeHelper;
        this.orderRepository = orderRepository;
        this.discountRepository = discountRepository;
        this.orderHelper = orderHelper;
    }

    @Override
    @Transactional(noRollbackFor = Exception.class)
    public void handlePaymentEvent(Event stripeEvent, StripeObject stripeObject) {
        if (!"payment_intent.succeeded".equals(stripeEvent.getType())) {
            log.info("Unhandled Stripe webhook event: {}", stripeEvent.getType());
            return;
        }
        PaymentIntent paymentIntent = (PaymentIntent) stripeObject;
        PaymentEntity paymentEntity = paymentRepository.findByPaymentId(paymentIntent.getId()).orElseThrow(() ->
                new ApiException(ExceptionErrorCode.ORDER_NOT_FOUND.getCode(),
                        ExceptionErrorCode.ORDER_NOT_FOUND.getMessage() + " Payment ID: " + paymentIntent.getId()));
        if (PaymentStatusEnum.PAID.name().equals(paymentEntity.getStatus())) {
            log.info("Order already marked PAID, skipping. paymentId={}, orderId={}", paymentEntity.getId(),
                    paymentEntity.getOrder().getId());
            return;
        }
        paymentEntity.setStatus(PaymentStatusEnum.PAID.name());
        paymentRepository.saveAndFlush(paymentEntity);
        OrderEntity orderEntity = paymentEntity.getOrder();
        Long orderNumber = storeHelper.incrementAndGetNextOrderNumber(orderEntity.getStore().getId());
        orderEntity.setOrderNumber(orderEntity.getStore().getDccoveStoreName().substring(0, 1).toUpperCase() + "-" + orderNumber);
        OrderEntity savedOrderEntity = orderRepository.saveAndFlush(orderEntity);
        if (PaymentReasonEnum.ONLINE_ORDER_PAYMENT.name().equals(paymentEntity.getPaymentReason())) {
            deliveryHelper.createPickupOrDeliveryAndModifyOrderStatus(savedOrderEntity, Boolean.TRUE);
        }
        orderHelper.sendOrderCreatedConfirmationEmail(savedOrderEntity);
        List<String> onceUsageDiscountIds = orderEntity.getOrderDiscounts().stream()
                .filter(Objects::nonNull)
                .filter(this::isOnceUsageLimitDiscount)
                .map(OrderDiscountEntity::getDiscountId)
                .filter(Objects::nonNull)
                .distinct()
                .toList();
        if (!onceUsageDiscountIds.isEmpty()) {
            discountRepository.markAsUsed(onceUsageDiscountIds, orderEntity.getStore().getId());
        }
    }

    @Override
    @Transactional(readOnly = true)
    public StripeConnectedAccountQueryResponseDTO queryStripeConnectedAccountLink(BaseRequestDTO baseRequestDTO) {
        try {
            StoreEntity storeEntity = storeHelper.fetchStoreEntity(baseRequestDTO.getStoreId());
            String region = supportedCountriesHelper.getRegionCode(storeEntity.getAddress().getCountry());
            StripeClient client = stripeClientFactory.getClient(region);
            String refreshOrReturnUrl = dccoveApplicationUrl + "/financials";
            Account account = client.accounts().retrieve(storeEntity.getStripeConnectedAccountId());
            boolean hasStartedOnboarding = Boolean.TRUE.equals(account.getDetailsSubmitted());
            boolean isPayoutsEnabled = Boolean.TRUE.equals(account.getPayoutsEnabled());
            AccountLinkCreateParams params = AccountLinkCreateParams.builder()
                    .setAccount(storeEntity.getStripeConnectedAccountId())
                    .setRefreshUrl(refreshOrReturnUrl)
                    .setReturnUrl(refreshOrReturnUrl)
                    .setType(isPayoutsEnabled ? AccountLinkCreateParams.Type.ACCOUNT_UPDATE : AccountLinkCreateParams.Type.ACCOUNT_ONBOARDING)
                    .build();
            AccountLink accountLink = client.accountLinks().create(params);
            StripeConnectedAccountQueryResponseDTO stripeConnectedAccountQueryResponseDTO = new StripeConnectedAccountQueryResponseDTO();
            stripeConnectedAccountQueryResponseDTO.setAccountLinkUrl(accountLink.getUrl());
            stripeConnectedAccountQueryResponseDTO.setHasStartedOnboarding(hasStartedOnboarding);
            stripeConnectedAccountQueryResponseDTO.setIsPayoutsEnabled(isPayoutsEnabled);
            return stripeConnectedAccountQueryResponseDTO;
        } catch (Exception exception) {
            log.error("Failed to query Stripe connected account link for store ID: {}", baseRequestDTO.getStoreId(), exception);
            throw new ApiException(ExceptionErrorCode.SOMETHING_WENT_WRONG.getCode(),
                    ExceptionErrorCode.SOMETHING_WENT_WRONG.getMessage());
        }
    }

    private boolean isOnceUsageLimitDiscount(OrderDiscountEntity orderDiscountEntity) {
        return DiscountUsageLimitEnum.ONCE.name().equals(orderDiscountEntity.getUsageLimit());
    }

}