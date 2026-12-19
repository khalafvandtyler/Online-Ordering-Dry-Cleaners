package com.dccove.backend.helper;

import com.dccove.backend.constant.*;
import com.dccove.backend.dto.request.OrderItemAddRequestDTO;
import com.dccove.backend.dto.response.OrderQueryResponseDTO;
import com.dccove.backend.entity.*;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.mapper.DiscountMapper;
import com.dccove.backend.mapper.ItemMapper;
import com.dccove.backend.mapper.OrderMapper;
import com.dccove.backend.repository.*;
import com.stripe.model.Transfer;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.thymeleaf.context.Context;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import static com.dccove.backend.constant.AppConstants.ORDER_ITEM_QUANTITIES_MAX;
import static com.dccove.backend.constant.PlatformMessageTemplateEnum.*;

@Component
@Slf4j
public class OrderHelper {

    @Value("${dccove.application.url:https://www.dccove.com}")
    private String dccoveApplicationUrl;

    private final OrderRepository orderRepository;
    private final OrderMapper orderMapper;
    private final SimpMessagingTemplate simpMessagingTemplate;
    private final ItemRepository itemRepository;
    private final ItemMapper itemMapper;
    private final DiscountRepository discountRepository;
    private final DiscountMapper discountMapper;
    private final CustomerRepository customerRepository;
    private final ReviewHelper reviewHelper;
    private final DiscountHelper discountHelper;
    private final MessageHelper messageHelper;
    private final StripeHelper stripeHelper;

    public OrderHelper(OrderRepository orderRepository,
                       OrderMapper orderMapper,
                       SimpMessagingTemplate simpMessagingTemplate,
                       ItemRepository itemRepository,
                       ItemMapper itemMapper,
                       DiscountRepository discountRepository,
                       DiscountMapper discountMapper,
                       CustomerRepository customerRepository,
                       ReviewHelper reviewHelper,
                       DiscountHelper discountHelper,
                       MessageHelper messageHelper,
                       StripeHelper stripeHelper) {
        this.orderRepository = orderRepository;
        this.orderMapper = orderMapper;
        this.simpMessagingTemplate = simpMessagingTemplate;
        this.itemRepository = itemRepository;
        this.itemMapper = itemMapper;
        this.discountRepository = discountRepository;
        this.discountMapper = discountMapper;
        this.customerRepository = customerRepository;
        this.reviewHelper = reviewHelper;
        this.discountHelper = discountHelper;
        this.messageHelper = messageHelper;
        this.stripeHelper = stripeHelper;
    }

    @Transactional(readOnly = true)
    public OrderEntity fetchOrderEntity(String orderId) {
        return orderRepository.findById(orderId).orElseThrow(() ->
                new ApiException(ExceptionErrorCode.ORDER_NOT_FOUND.getCode(),
                        ExceptionErrorCode.ORDER_NOT_FOUND.getMessage()));
    }

    public OrderQueryResponseDTO saveAndUpdateWebsocket(OrderEntity orderEntity, String status) {
        orderEntity.setStatus(status);
        OrderEntity savedOrderEntity = orderRepository.saveAndFlush(orderEntity);
        OrderQueryResponseDTO orderQueryResponseDTO = orderMapper.toDto(savedOrderEntity);
        simpMessagingTemplate.convertAndSend("/topic/order-status/" + orderEntity.getId(), orderQueryResponseDTO);
        if (OrderStatusEnum.DELIVERY_TO_CUSTOMER_COMPLETED.name().equalsIgnoreCase(status)) {
            sendOrderDeliveredToCustomerConfirmationEmail(savedOrderEntity);
            reviewHelper.createReviewSessionAndSendEmail(savedOrderEntity);
        }
        if (OrderStatusEnum.PICKUP_FROM_CUSTOMER_FAILED.name().equalsIgnoreCase(status) ||
                OrderStatusEnum.PICKUP_CANCELED.name().equalsIgnoreCase(status) ||
                OrderStatusEnum.PICKUP_RETURNED.name().equalsIgnoreCase(status) ||
                OrderStatusEnum.CANCELLED_BY_STORE.name().equalsIgnoreCase(status)) {
            fullRefundToCustomerAndSendEmail(orderEntity);
        }
        if (OrderStatusEnum.PICKUP_FROM_STORE_FAILED.name().equalsIgnoreCase(status) ||
                OrderStatusEnum.DELIVERY_CANCELED.name().equalsIgnoreCase(status) ||
                OrderStatusEnum.DELIVERY_RETURNED.name().equalsIgnoreCase(status)) {
            partialRefundToCustomer(orderEntity);
        }
        return orderQueryResponseDTO;
    }

    public List<OrderItemEntity> fetchItemsEntities(List<OrderItemAddRequestDTO> items, String storeId) {
        List<String> itemIds = items.stream().map(OrderItemAddRequestDTO::getItemId).collect(Collectors.toList());
        List<ItemEntity> itemEntities = itemRepository.findAllByIdInAndStoreId(itemIds, storeId);
        List<OrderItemEntity> orderItemEntities = itemMapper.toOrderItemEntityList(itemEntities);
        Map<String, Long> itemQuantityMap = items.stream()
                .collect(Collectors.toMap(OrderItemAddRequestDTO::getItemId, OrderItemAddRequestDTO::getQuantity));
        int totalQuantities = 0;
        for (OrderItemEntity orderItemEntity : orderItemEntities) {
            Long quantity = itemQuantityMap.get(orderItemEntity.getItemId());
            if (quantity != null) {
                orderItemEntity.setQuantity(quantity);
                totalQuantities += quantity;
            }
        }
        if (totalQuantities <= 0 || totalQuantities > ORDER_ITEM_QUANTITIES_MAX) {
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() + " - Total quantity must be between 1 and " + ORDER_ITEM_QUANTITIES_MAX);
        }
        if (items.size() != itemEntities.size() || items.size() != orderItemEntities.size()) {
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() + " - One or more item IDs are not valid");
        }
        return orderItemEntities;
    }

    public List<OrderDiscountEntity> fetchDiscountEntities(Set<String> discountIds, String storeId) {
        List<DiscountEntity> discountEntities = new ArrayList<>();
        if (discountIds != null && !discountIds.isEmpty()) {
            discountEntities = discountRepository.findAllByIdInAndStoreId(new ArrayList<>(discountIds), storeId);
            if (discountEntities.size() != discountIds.size()) {
                throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                        ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() + " - One or more discount IDs are not valid");
            }
        }
        for (DiscountEntity discountEntity : discountEntities) {
            discountHelper.checkDiscount(discountEntity);
        }
        return discountMapper.toOrderDiscountEntityList(discountEntities);
    }

    public BigDecimal calculateTotalPrice(BigDecimal pickupAndDeliveryFees, List<OrderItemEntity> orderItemEntities,
                                           List<OrderDiscountEntity> discountEntities, BigDecimal taxRate,
                                          OrderEntity orderEntity) {
        // Calculate total price of all order items
        BigDecimal itemsTotal = calculateOrderItemsTotalPrice(orderItemEntities);
        // Initialize total discount
        BigDecimal discountTotal = BigDecimal.ZERO;
        BigDecimal discountAmount;
        for (OrderDiscountEntity discountEntity : discountEntities) {
            discountAmount = calculateDiscountTotal(discountEntity, itemsTotal);
            discountTotal = discountTotal.add(discountAmount);
            discountEntity.setDiscountTotal(discountAmount);
        }
        // Ensure discount does not exceed items total
        if (discountTotal.compareTo(itemsTotal) > 0) {
            discountTotal = itemsTotal;
        }
        // Price after discount
        BigDecimal discountedItemsTotal = itemsTotal
                .subtract(discountTotal)
                .setScale(2, RoundingMode.HALF_UP);

        // Calculate tax AFTER discount
        BigDecimal taxAmount = discountedItemsTotal
                .multiply(taxRate)
                .divide(
                        BigDecimal.valueOf(100),
                        2,
                        RoundingMode.HALF_UP
                );
        orderEntity.setTax(taxAmount);
        // Total = discounted items + tax + delivery
        return discountedItemsTotal
                .add(taxAmount)
                .add(pickupAndDeliveryFees)
                .setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal calculateDiscountTotal(OrderDiscountEntity discountEntity, BigDecimal itemsTotal) {
        BigDecimal discountAmount = BigDecimal.ZERO;
        if (discountEntity.getType().equalsIgnoreCase(DiscountTypeEnum.PERCENTAGE.name())) {
            // For percentage discounts: discount = itemsTotal * (percentage / 100)
            BigDecimal percentage = discountEntity.getAmount();
            discountAmount = itemsTotal.multiply(percentage)
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        } else if (discountEntity.getType().equalsIgnoreCase(DiscountTypeEnum.FIXED.name())) {
            // For fixed discounts: add the fixed amount
            discountAmount = discountEntity.getAmount();
        }
        return discountAmount;
    }

    private BigDecimal calculateOrderItemsTotalPrice(List<OrderItemEntity> orderItemEntities) {
        return orderItemEntities.stream()
                .map(item -> item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public OrderEntity saveOrderEntity(OrderEntity orderEntity, StoreEntity storeEntity,
                                        List<OrderItemEntity> orderItemEntities,
                                        List<OrderDiscountEntity> orderDiscountEntities) {
        CustomerEntity customerEntity = orderEntity.getCustomer();
        customerEntity.setStore(storeEntity);
        CustomerEntity savedCustomer = customerRepository.saveAndFlush(customerEntity);
        orderEntity.setCustomer(savedCustomer);
        orderEntity.setCurrency(storeEntity.getCurrency());
        orderEntity.setStore(storeEntity);
        for (OrderItemEntity item : orderItemEntities) {
            item.setOrder(orderEntity);
        }
        orderEntity.setOrderItems(orderItemEntities);
        for (OrderDiscountEntity discount : orderDiscountEntities) {
            discount.setOrder(orderEntity);
        }
        orderEntity.setOrderDiscounts(orderDiscountEntities);
        orderEntity.setStatus(OrderStatusEnum.CREATED.toString());
        ReviewEntity reviewEntity = new ReviewEntity();
        reviewEntity.setOrder(orderEntity);
        reviewEntity.setStore(storeEntity);
        orderEntity.setReview(reviewEntity);
        return orderRepository.saveAndFlush(orderEntity);
    }

    @Transactional(readOnly = true)
    public OrderEntity fetchOrderEntityByIdAndDccoveStoreName(String orderId, String dccoveStoreName) {
        OrderEntity orderEntity = orderRepository.findByIdAndStoreDccoveStoreName(orderId, dccoveStoreName);
        if (orderEntity == null) {
            throw new ApiException(ExceptionErrorCode.ORDER_NOT_FOUND.getCode(),
                    ExceptionErrorCode.ORDER_NOT_FOUND.getMessage());
        }
        return orderEntity;
    }

    public void checkIfOrderIsDeliveredToStoreAndSendEmail(OrderEntity orderEntity, String orderStatus) {
        if (OrderStatusEnum.DELIVERY_TO_STORE_COMPLETED.name().equalsIgnoreCase(orderStatus)) {
            orderEntity.setDeliveredToStore(LocalDateTime.now(ZoneOffset.UTC));
            sendOrderDeliveredToStoreConfirmationEmail(orderEntity);
        }
    }

    public BigDecimal getPickupAndDeliveryFees(OrderEntity orderEntity) {
        return orderEntity.getDeliveries().stream()
                .filter(Objects::nonNull)
                .filter(delivery -> DeliveryTypeEnum.PICKUP.name().equals(delivery.getType()))
                .map(DeliveryEntity::getQuoteCost)
                .filter(Objects::nonNull)
                .findFirst()
                .map(quoteCost -> quoteCost.multiply(BigDecimal.valueOf(2)))
                .orElse(null);
    }

    public void sendOrderCreatedConfirmationEmail(OrderEntity orderEntity) {
        Context context = new Context();
        context.setVariable("firstName", orderEntity.getCustomer().getFirstName());
        context.setVariable("storeName", orderEntity.getStore().getName());
        context.setVariable("customerName", orderEntity.getCustomer().getFirstName() + " "
                        + orderEntity.getCustomer().getLastName()
        );
        context.setVariable("orderNumber", orderEntity.getOrderNumber());
        context.setVariable("orderLink", getOrderLink(orderEntity));
        context.setVariable("order", orderEntity);
        context.setVariable("storeAddress", formatAddress(orderEntity.getStore().getAddress()));
        context.setVariable("customerAddress", formatAddress(orderEntity.getCustomer().getAddress()));
        Map<String, String> categoryLabels = new LinkedHashMap<>();
        if (LocaleEnum.FR_CA.getCode().equalsIgnoreCase(orderEntity.getStore().getLocale())) {
            categoryLabels.put(ItemTypeEnum.DRY_CLEANING.name(), "Nettoyage à sec");
            categoryLabels.put(ItemTypeEnum.WASH_AND_FOLD.name(), "Lavage et pliage");
            categoryLabels.put(ItemTypeEnum.IRONING.name(), "Repassage");
            categoryLabels.put(ItemTypeEnum.HOUSEHOLD.name(), "Linge de maison");
            categoryLabels.put(ItemTypeEnum.ALTERATIONS.name(), "Retouches");
            categoryLabels.put(ItemTypeEnum.OTHERS.name(), "Autres");
        } else {
            categoryLabels.put(ItemTypeEnum.DRY_CLEANING.name(), "Dry Cleaning");
            categoryLabels.put(ItemTypeEnum.WASH_AND_FOLD.name(), "Wash and Fold");
            categoryLabels.put(ItemTypeEnum.IRONING.name(), "Ironing");
            categoryLabels.put(ItemTypeEnum.HOUSEHOLD.name(), "Household");
            categoryLabels.put(ItemTypeEnum.ALTERATIONS.name(), "Alterations");
            categoryLabels.put(ItemTypeEnum.OTHERS.name(), "Others");
        }
        context.setVariable("categoryLabels", categoryLabels);
        Map<String, List<OrderItemEntity>> categorizedItems = new LinkedHashMap<>();

        categoryLabels.keySet().forEach(category -> {
            List<OrderItemEntity> items = orderEntity.getOrderItems()
                    .stream()
                    .filter(item -> category.equals(item.getCategory()))
                    .toList();
            if (!items.isEmpty()) {
                categorizedItems.put(category, items);
            }
        });

        context.setVariable("categorizedItems", categorizedItems);
        BigDecimal itemSubtotal = orderEntity.getOrderItems()
                .stream()
                .map(item -> item.getPrice()
                        .multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        context.setVariable("itemSubtotal", itemSubtotal);
        context.setVariable("pickupAndDeliveryFees", getPickupAndDeliveryFees(orderEntity));

        messageHelper.processAndSendEmail(ORDER_CREATED_CONFIRMATION.name(), orderEntity.getStore().getLocale(), context,
                orderEntity.getCustomer().getEmail(), null);
    }

    public void sendOrderDeliveredToStoreConfirmationEmail(OrderEntity orderEntity) {
        Context context = new Context();
        context.setVariable("firstName", orderEntity.getCustomer().getFirstName());
        context.setVariable("storeName", orderEntity.getStore().getName());
        context.setVariable("orderNumber", orderEntity.getOrderNumber());
        context.setVariable("orderLink", getOrderLink(orderEntity));
        messageHelper.processAndSendEmail(ORDER_DELIVERED_TO_STORE_CONFIRMATION.name(), orderEntity.getStore().getLocale(),
                context, orderEntity.getCustomer().getEmail(), null);
    }

    public void sendOrderCompletedAtStoreConfirmationEmail(OrderEntity orderEntity) {
        Context context = new Context();
        context.setVariable("firstName", orderEntity.getCustomer().getFirstName());
        context.setVariable("storeName", orderEntity.getStore().getName());
        context.setVariable("orderNumber", orderEntity.getOrderNumber());
        context.setVariable("deliveryScheduleLink", dccoveApplicationUrl + "/store/" +
                orderEntity.getStore().getDccoveStoreName() + "/online-order-schedule-delivery/" + orderEntity.getId());
        messageHelper.processAndSendEmail(ORDER_COMPLETED_AT_STORE_CONFIRMATION.name(), orderEntity.getStore().getLocale(),
                context, orderEntity.getCustomer().getEmail(), null);
    }

    public void sendOrderDeliveryScheduledConfirmationEmail(OrderEntity orderEntity) {
        Context context = new Context();
        context.setVariable("firstName", orderEntity.getCustomer().getFirstName());
        context.setVariable("storeName", orderEntity.getStore().getName());
        context.setVariable("orderNumber", orderEntity.getOrderNumber());
        context.setVariable("orderLink", getOrderLink(orderEntity));
        messageHelper.processAndSendEmail(ORDER_DELIVERY_SCHEDULED_CONFIRMATION.name(), orderEntity.getStore().getLocale(),
                context, orderEntity.getCustomer().getEmail(), null);
    }

    public void sendOrderDeliveredToCustomerConfirmationEmail(OrderEntity orderEntity) {
        Context context = new Context();
        context.setVariable("firstName", orderEntity.getCustomer().getFirstName());
        context.setVariable("storeName", orderEntity.getStore().getName());
        context.setVariable("orderNumber", orderEntity.getOrderNumber());
        messageHelper.processAndSendEmail(ORDER_DELIVERED_TO_CUSTOMER_CONFIRMATION.name(), orderEntity.getStore().getLocale(),
                context, orderEntity.getCustomer().getEmail(), null);
    }

    public void sendOrderCancellationConfirmationEmail(OrderEntity orderEntity) {
        Context context = new Context();
        context.setVariable("firstName", orderEntity.getCustomer().getFirstName());
        context.setVariable("storeName", orderEntity.getStore().getName());
        context.setVariable("orderNumber", orderEntity.getOrderNumber());
        messageHelper.processAndSendEmail(ORDER_CANCELLATION_CONFIRMATION.name(), orderEntity.getStore().getLocale(),
                context, orderEntity.getCustomer().getEmail(), null);
    }

    private String getOrderLink(OrderEntity orderEntity) {
        return dccoveApplicationUrl + "/store/" + orderEntity.getStore().getDccoveStoreName() +
                "/online-order-status/" + orderEntity.getId();
    }

    private String formatAddress(AddressEntity address) {
        if (address == null) {
            return "";
        }
        return Stream.of(address.getStreetAddress(),
                        address.getUnit(),
                        address.getCity(),
                        address.getState(),
                        address.getPostalCode(),
                        address.getCountry()
                )
                .filter(Objects::nonNull)
                .filter(value -> !value.isBlank())
                .collect(Collectors.joining(", "));
    }

    public void fullRefundToCustomerAndSendEmail(OrderEntity orderEntity) {
        stripeHelper.createStripeFullRefund(orderEntity);
        sendOrderCancellationConfirmationEmail(orderEntity);

    }

    public void partialRefundToCustomer(OrderEntity orderEntity) {
        stripeHelper.createStripePartialRefund(orderEntity, getPickupAndDeliveryFees(orderEntity)
                .divide(BigDecimal.valueOf(2), RoundingMode.HALF_UP));
    }

    public void createStripeTransfer(OrderEntity orderEntity) {
        if (stripeHelper.checkIfStoreHasCompletedStripeFinancials(orderEntity.getStore())) {
            Transfer transfer = stripeHelper.createStripeTransfer(orderEntity);
            if (transfer != null) {
                orderEntity.setTransferId(transfer.getId());
                orderEntity.setTransferInitiatedAt(LocalDateTime.now(ZoneOffset.UTC));
                orderRepository.save(orderEntity);
            }
        }
    }

    public List<OrderEntity> findOrdersWithIncompleteTransfers() {
        return orderRepository.findOrdersWithIncompleteTransfers();
    }

}
