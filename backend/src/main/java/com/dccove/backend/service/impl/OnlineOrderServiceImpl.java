package com.dccove.backend.service.impl;

import com.dccove.backend.constant.*;
import com.dccove.backend.dto.client.DeliveryQuoteRequestDTO;
import com.dccove.backend.dto.client.DeliveryQuoteResponseDTO;
import com.dccove.backend.dto.request.OnlineOrderAddRequestDTO;
import com.dccove.backend.dto.request.OrderScheduleDeliveryAddRequestDTO;
import com.dccove.backend.dto.response.OrderQueryResponseDTO;
import com.dccove.backend.entity.*;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.helper.*;
import com.dccove.backend.mapper.DeliveryMapper;
import com.dccove.backend.mapper.OrderMapper;
import com.dccove.backend.service.DeliveryService;
import com.dccove.backend.service.OnlineOrderService;
import com.dccove.backend.util.CalendarUtil;
import com.dccove.backend.util.MonetaryUtil;
import com.stripe.model.PaymentIntent;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import static com.dccove.backend.constant.AppConstants.DCCOVE_COMMISSION_RATE;
import static com.dccove.backend.constant.AppConstants.MINIMUM_ORDER_AMOUNT;

@Service
@Slf4j
public class OnlineOrderServiceImpl implements OnlineOrderService {

    private final StoreHelper storeHelper;
    private final OrderMapper orderMapper;
    private final OrderHelper orderHelper;
    private final SupportedCountriesHelper supportedCountriesHelper;
    private final DeliveryMapper deliveryMapper;
    private final DeliveryService deliveryService;
    private final StripeHelper stripeHelper;
    private final DeliveryHelper deliveryHelper;

    public OnlineOrderServiceImpl(StoreHelper storeHelper,
                                  OrderMapper orderMapper,
                                  OrderHelper orderHelper,
                                  SupportedCountriesHelper supportedCountriesHelper,
                                  DeliveryMapper deliveryMapper,
                                  DeliveryService deliveryService,
                                  StripeHelper stripeHelper,
                                  DeliveryHelper deliveryHelper) {
        this.storeHelper = storeHelper;
        this.orderMapper = orderMapper;
        this.orderHelper = orderHelper;
        this.supportedCountriesHelper = supportedCountriesHelper;
        this.deliveryMapper = deliveryMapper;
        this.deliveryService = deliveryService;
        this.stripeHelper = stripeHelper;
        this.deliveryHelper = deliveryHelper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public OrderQueryResponseDTO addOnlineOrder(OnlineOrderAddRequestDTO onlineOrderAddRequestDTO) {
        StoreEntity storeEntity = storeHelper.fetchStoreEntity(onlineOrderAddRequestDTO.getStoreId());
        if (Boolean.FALSE.equals(storeEntity.getIsAcceptingOrder())) {
            throw new ApiException(ExceptionErrorCode.STORE_NOT_ACCEPTING_ORDERS.getCode(),
                    ExceptionErrorCode.STORE_NOT_ACCEPTING_ORDERS.getMessage());
        }
        LocalDateTime orderScheduledDate;
        ZoneId storeZone = ZoneId.of(storeEntity.getTimeZone());
        LocalDateTime now = LocalDateTime.now(storeZone);
        LocalDateTime maxScheduledDate = now.plusDays(8);
        if (onlineOrderAddRequestDTO.getPickupScheduledDate() != null) {
            orderScheduledDate = onlineOrderAddRequestDTO.getPickupScheduledDate();
            if (orderScheduledDate.isBefore(now) || orderScheduledDate.isAfter(maxScheduledDate)) {
                throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                        ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage()
                );
            }
        } else {
            orderScheduledDate = LocalDateTime.now(ZoneId.of(storeEntity.getTimeZone()));
        }
        if (!storeHelper.isStoreOpenAt(storeEntity, orderScheduledDate)) {
            throw new ApiException(ExceptionErrorCode.STORE_NOT_OPEN.getCode(),
                    ExceptionErrorCode.STORE_NOT_OPEN.getMessage());
        }
        if (!onlineOrderAddRequestDTO.getCurrency().equals(storeEntity.getCurrency())) {
            throw new ApiException(ExceptionErrorCode.CURRENCY_MISMATCH.getCode(),
                    ExceptionErrorCode.CURRENCY_MISMATCH.getMessage());
        }

        DeliveryQuoteRequestDTO deliveryQuoteRequestDTO = new DeliveryQuoteRequestDTO();
        deliveryQuoteRequestDTO.setRegionCode(supportedCountriesHelper.getRegionCode(storeEntity.getAddress().getCountry()));
        deliveryQuoteRequestDTO.setPickupAddress(deliveryMapper.toBaseDeliveryAddressRequestDto(
                onlineOrderAddRequestDTO.getCustomer().getAddress()));
        deliveryQuoteRequestDTO.setDropOffAddress(deliveryMapper.toBaseDeliveryAddressRequestDto(storeEntity.getAddress()));
        deliveryQuoteRequestDTO.setPickupReadyAt(CalendarUtil.toRFC3339Timestamp(
                onlineOrderAddRequestDTO.getPickupScheduledDate(), storeEntity.getTimeZone()));
        DeliveryQuoteResponseDTO deliveryQuoteResponseDTO = deliveryService.getQuote(deliveryQuoteRequestDTO);
        if (deliveryQuoteResponseDTO == null || deliveryQuoteResponseDTO.getCost() == null) {
            throw new ApiException(ExceptionErrorCode.DELIVERY_QUOTE_ERROR.getCode(),
                    ExceptionErrorCode.DELIVERY_QUOTE_ERROR.getMessage());
        }
        BigDecimal pickupAndDeliveryFees = deliveryQuoteResponseDTO.getCost()
                .multiply(BigDecimal.valueOf(2))
                .setScale(2, RoundingMode.HALF_UP);
        return buildAndSaveOrder(storeEntity, onlineOrderAddRequestDTO, pickupAndDeliveryFees, deliveryQuoteResponseDTO);
    }

    @Override
    @Transactional(noRollbackFor = Exception.class)
    public OrderQueryResponseDTO scheduleOnlineOrderDelivery(OrderScheduleDeliveryAddRequestDTO orderScheduleDeliveryAddRequestDTO) {
        OrderEntity orderEntity = orderHelper.fetchOrderEntityByIdAndDccoveStoreName(orderScheduleDeliveryAddRequestDTO.getOrderId(),
                orderScheduleDeliveryAddRequestDTO.getDccoveStoreName());
        if (!OrderStatusEnum.COMPLETED_IN_STORE.name().equalsIgnoreCase(orderEntity.getStatus()) ||
                !SalesChannelEnum.ONLINE.name().equals(orderEntity.getSalesChannel())) {
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage());
        }
        DeliveryEntity deliveryEntity = orderEntity.getDeliveries().stream()
                .filter(delivery -> DeliveryTypeEnum.DELIVERY.name().equals(delivery.getType()))
                .findFirst()
                .orElseThrow(() -> new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                        ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage()));
        deliveryEntity.setScheduledDateTime(CalendarUtil.convertToUtc(
                orderScheduleDeliveryAddRequestDTO.getDeliveryScheduledDate(), orderEntity.getStore().getTimeZone()));
        deliveryHelper.createPickupOrDeliveryAndModifyOrderStatus(orderEntity, Boolean.FALSE);
        orderHelper.sendOrderDeliveryScheduledConfirmationEmail(orderEntity);
        return orderMapper.toDto(orderEntity);
    }

    private OrderQueryResponseDTO buildAndSaveOrder(StoreEntity storeEntity,
                                                    OnlineOrderAddRequestDTO onlineOrderAddRequestDTO,
                                                    BigDecimal pickupAndDeliveryFees,
                                                    DeliveryQuoteResponseDTO deliveryQuoteResponseDTO) {
        String stripeClientSecret = null;
        String stripePaymentId = null;
        List<OrderItemEntity> orderItemEntities = orderHelper.fetchItemsEntities(onlineOrderAddRequestDTO.getItems(),
                onlineOrderAddRequestDTO.getStoreId());
        if (!onlineOrderAddRequestDTO.getCurrency().equals(orderItemEntities.getFirst().getCurrency())) {
            throw new ApiException(ExceptionErrorCode.CURRENCY_MISMATCH.getCode(),
                    ExceptionErrorCode.CURRENCY_MISMATCH.getMessage());
        }
        // Remove duplicate discount ids, if any
        Set<String> discountIds = new HashSet<>(onlineOrderAddRequestDTO.getDiscountIds());
        List<OrderDiscountEntity> orderDiscountEntities = orderHelper.fetchDiscountEntities(discountIds,
                onlineOrderAddRequestDTO.getStoreId());
        OrderEntity orderEntity = orderMapper.toEntity(onlineOrderAddRequestDTO);
        BigDecimal totalPrice = orderHelper.calculateTotalPrice(pickupAndDeliveryFees, orderItemEntities,
                orderDiscountEntities, storeEntity.getTaxRate(), orderEntity);
        BigDecimal expectedPrice = totalPrice.subtract(pickupAndDeliveryFees).subtract(orderEntity.getTax());
        if (onlineOrderAddRequestDTO.getTotalPrice().compareTo(expectedPrice) != 0) {
            log.error("Price Mismatch: Expected Price = {}, Actual Price from Frontend = {}",
                    expectedPrice, onlineOrderAddRequestDTO.getTotalPrice());
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() + " - Price Mismatch"
            );
        }
        if (expectedPrice.compareTo(MINIMUM_ORDER_AMOUNT) < 0) {
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() + " - Item price must be at least 10"
            );
        }
        String region = supportedCountriesHelper.getRegionCode(storeEntity.getAddress().getCountry());
        PaymentIntent paymentIntent = stripeHelper.createStripePaymentIntent(MonetaryUtil.convertToCents(totalPrice),
                storeEntity.getCurrency(), region);
        stripeClientSecret = paymentIntent.getClientSecret();
        stripePaymentId = paymentIntent.getId();

        orderEntity.setSalesChannel(SalesChannelEnum.ONLINE.name());
        PaymentEntity paymentEntity = new PaymentEntity();
        paymentEntity.setPaymentId(stripePaymentId);
        paymentEntity.setProviderName(PaymentProviderEnum.STRIPE.name());
        paymentEntity.setPaymentReason(PaymentReasonEnum.ONLINE_ORDER_PAYMENT.name());
        paymentEntity.setStatus(PaymentStatusEnum.PAYMENT_INTENT_CREATED.name());
        paymentEntity.setAmount(totalPrice);
        paymentEntity.setOrder(orderEntity);
        orderEntity.getPayments().add(paymentEntity);

        BigDecimal storeRevenueBeforeTax = totalPrice
                .subtract(pickupAndDeliveryFees)
                .subtract(orderEntity.getTax())
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal storePayout = storeRevenueBeforeTax
                .multiply(BigDecimal.ONE.subtract(DCCOVE_COMMISSION_RATE))
                .setScale(2, RoundingMode.HALF_UP);

        orderEntity.setStorePayout(storePayout);
        orderEntity.setTotalPrice(totalPrice);

        DeliveryEntity pickupDeliveryEntity = new DeliveryEntity();
        pickupDeliveryEntity.setType(DeliveryTypeEnum.PICKUP.name());
        pickupDeliveryEntity.setQuoteId(deliveryQuoteResponseDTO.getQuoteId());
        pickupDeliveryEntity.setQuoteCost(deliveryQuoteResponseDTO.getCost());
        pickupDeliveryEntity.setQuoteProviderName(deliveryQuoteResponseDTO.getProviderName());
        pickupDeliveryEntity.setQuoteExpiryDateTime(deliveryQuoteResponseDTO.getExpiresAt());
        pickupDeliveryEntity.setScheduledDateTime(CalendarUtil.convertToUtc(
                onlineOrderAddRequestDTO.getPickupScheduledDate(), storeEntity.getTimeZone()));
        pickupDeliveryEntity.setPackageCount(onlineOrderAddRequestDTO.getPickupLaundryBagsCount());
        pickupDeliveryEntity.setPackageSize(onlineOrderAddRequestDTO.getPickupLaundryBagsSize());
        orderEntity.getDeliveries().add(pickupDeliveryEntity);
        pickupDeliveryEntity.setOrder(orderEntity);

        OrderEntity savedOrderEntity = orderHelper.saveOrderEntity(orderEntity, storeEntity, orderItemEntities, orderDiscountEntities);
        OrderQueryResponseDTO orderQueryResponseDTO = orderMapper.toDto(savedOrderEntity);
        orderQueryResponseDTO.setStripeClientSecret(stripeClientSecret);
        return orderQueryResponseDTO;
    }
}
