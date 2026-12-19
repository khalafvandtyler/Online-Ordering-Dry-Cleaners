package com.dccove.backend.service.impl;

import com.dccove.backend.constant.*;
import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.OrderQueryResponseDTO;
import com.dccove.backend.dto.response.OrderQueryStatusResponseDTO;
import com.dccove.backend.entity.*;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.handler.PagedApiResponse;
import com.dccove.backend.helper.OperatorHelper;
import com.dccove.backend.helper.OrderHelper;
import com.dccove.backend.helper.StoreHelper;
import com.dccove.backend.helper.StripeHelper;
import com.dccove.backend.mapper.OrderMapper;
import com.dccove.backend.repository.*;
import com.dccove.backend.service.*;
import com.stripe.exception.StripeException;
import com.stripe.model.Transfer;
import jakarta.persistence.criteria.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import static com.dccove.backend.constant.AppConstants.ORDER_MAXIMUM_AMOUNT_FOR_CANCELLATION;

@Service
@Slf4j
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final OrderMapper orderMapper;
    private final OrderHelper orderHelper;
    private final OrderNoteRepository orderNoteRepository;
    private final OperatorRepository operatorRepository;
    private final OperatorHelper operatorHelper;

    public OrderServiceImpl(OrderRepository orderRepository,
                            OrderMapper orderMapper,
                            OrderHelper orderHelper,
                            OrderNoteRepository orderNoteRepository,
                            OperatorRepository operatorRepository,
                            OperatorHelper operatorHelper) {
        this.orderRepository = orderRepository;
        this.orderMapper = orderMapper;
        this.orderHelper = orderHelper;
        this.orderNoteRepository = orderNoteRepository;
        this.operatorRepository = operatorRepository;
        this.operatorHelper = operatorHelper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public OrderQueryResponseDTO markOrderAsCompleted(OrderModifyMarkAsDoneRequestDTO orderModifyMarkAsDoneRequestDTO) {
        OrderEntity orderEntity = fetchOrderEntity(orderModifyMarkAsDoneRequestDTO.getOrderId(),
                orderModifyMarkAsDoneRequestDTO.getStoreId());
        // Orders with these statuses cannot be marked as completed
        String currentStatus = orderEntity.getStatus();
        if (OrderStatusEnum.PICKUP_FROM_CUSTOMER_FAILED.name().equalsIgnoreCase(currentStatus)
                || OrderStatusEnum.PICKUP_CANCELED.name().equalsIgnoreCase(currentStatus)
                || OrderStatusEnum.PICKUP_RETURNED.name().equalsIgnoreCase(currentStatus)
                || OrderStatusEnum.CANCELLED_BY_STORE.name().equalsIgnoreCase(currentStatus)) {
            log.error("Cannot mark order as completed for status: {} - Order ID: {}", currentStatus, orderEntity.getId());
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage()
            );
        }
        if (orderEntity.getCompletedAtStore() != null) {
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage());
        }
        if (orderEntity.getTransferId() != null || orderEntity.getTotalPrice() == null || orderEntity.getStorePayout() == null) {
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() + " - Marking Order as Completed - Order ID: "
                            + orderEntity.getId());
        }
        orderEntity.setCompletedAtStore(LocalDateTime.now(ZoneOffset.UTC));
        DeliveryEntity deliveryEntity = new DeliveryEntity();
        deliveryEntity.setType(DeliveryTypeEnum.DELIVERY.name());
        deliveryEntity.setPackageCount(orderModifyMarkAsDoneRequestDTO.getDeliveryLaundryBagsCount());
        deliveryEntity.setPackageSize(orderModifyMarkAsDoneRequestDTO.getDeliveryLaundryBagsSize());
        orderEntity.getDeliveries().add(deliveryEntity);
        deliveryEntity.setOrder(orderEntity);
        orderHelper.sendOrderCompletedAtStoreConfirmationEmail(orderEntity);
        orderHelper.createStripeTransfer(orderEntity);
        return orderHelper.saveAndUpdateWebsocket(orderEntity, OrderStatusEnum.COMPLETED_IN_STORE.name());
    }

    @Override
    @Transactional(readOnly = true)
    public PagedApiResponse<OrderQueryResponseDTO> queryOrSearchOrders(OrderQueryRequestDTO orderQueryRequestDTO) {
        Pageable pageable = PageRequest.of(orderQueryRequestDTO.getPageNumber() - 1,
                orderQueryRequestDTO.getPageSize(), Sort.by(Sort.Direction.DESC, "orderNumber"));
        boolean isSearchingOrFilteringOrders = (orderQueryRequestDTO.getSearchTerm() != null &&
                !orderQueryRequestDTO.getSearchTerm().isBlank()) ||
                (orderQueryRequestDTO.getStatuses() != null && !orderQueryRequestDTO.getStatuses().isEmpty()) ||
                (orderQueryRequestDTO.getCategory() != null && !orderQueryRequestDTO.getCategory().isBlank());
        Page<OrderEntity> ordersPage;
        if (isSearchingOrFilteringOrders) {
            ordersPage = orderRepository.findAll(searchOrFilterOrdersByStoreId(orderQueryRequestDTO), pageable);
        } else {
            ordersPage = orderRepository.findAllByStoreIdAndOrderNumberIsNotNull(orderQueryRequestDTO.getStoreId(), pageable);
        }
        return PagedApiResponse.ok(ordersPage, orderMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderQueryStatusResponseDTO queryOrderStatus(BasePublicEndpointRequestDTO basePublicEndpointRequestDTO) {
        OrderEntity orderEntity = orderHelper.fetchOrderEntityByIdAndDccoveStoreName(basePublicEndpointRequestDTO.getOrderId(),
                basePublicEndpointRequestDTO.getDccoveStoreName());
        return orderMapper.toQueryStatusDto(orderEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderEntity fetchOrderEntity(String orderId, String storeId) {
        OrderEntity order = orderRepository.findByIdAndStoreId(orderId, storeId);
        if (order == null) {
            throw new ApiException(ExceptionErrorCode.ORDER_NOT_FOUND.getCode(),
                    ExceptionErrorCode.ORDER_NOT_FOUND.getMessage());
        }
        return order;
    }

    @Override
    @Transactional(readOnly = true)
    public OrderQueryResponseDTO queryOrderByIdAndDccoveStoreName(BasePublicEndpointRequestDTO basePublicEndpointRequestDTO) {
        OrderEntity orderEntity = orderHelper.fetchOrderEntityByIdAndDccoveStoreName(basePublicEndpointRequestDTO.getOrderId(),
                basePublicEndpointRequestDTO.getDccoveStoreName());
        return orderMapper.toDto(orderEntity);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean addNote(OrderAddNoteRequestDTO orderAddNoteRequestDTO) {
        OrderNoteEntity orderNoteEntity = new OrderNoteEntity();
        orderNoteEntity.setNote(orderAddNoteRequestDTO.getNote());
        orderNoteEntity.setOrder(orderRepository.getReferenceById(orderAddNoteRequestDTO.getOrderId()));
        // Operators can be deleted, so we retrieve and set the operator first and last names separately
        OperatorEntity operatorEntity = operatorRepository.findByIdAndStoreId(orderAddNoteRequestDTO.getOperatorId(),
                orderAddNoteRequestDTO.getStoreId())
                .orElseThrow(() -> new ApiException(ExceptionErrorCode.OPERATOR_NOT_FOUND.getCode(),
                        ExceptionErrorCode.OPERATOR_NOT_FOUND.getMessage()));
        orderNoteEntity.setOperatorFirstName(operatorEntity.getFirstName());
        orderNoteEntity.setOperatorLastName(operatorEntity.getLastName());
        orderNoteRepository.saveAndFlush(orderNoteEntity);
        return Boolean.TRUE;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean cancelOrder(BaseOrderRequestDTO baseOrderRequestDTO) {
        OrderEntity orderEntity = fetchOrderEntity(baseOrderRequestDTO.getOrderId(), baseOrderRequestDTO.getStoreId());
        String currentStatus = orderEntity.getStatus();
        if (OrderStatusEnum.PICKUP_FROM_CUSTOMER_FAILED.name().equalsIgnoreCase(currentStatus)
                || OrderStatusEnum.PICKUP_CANCELED.name().equalsIgnoreCase(currentStatus)
                || OrderStatusEnum.PICKUP_RETURNED.name().equalsIgnoreCase(currentStatus)
                || OrderStatusEnum.CANCELLED_BY_STORE.name().equalsIgnoreCase(currentStatus)
                || orderEntity.getCompletedAtStore() != null) {
            log.error("Cannot cancel order for status: {} - Order ID: {}", currentStatus, orderEntity.getId());
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage()
            );
        }
        if (orderEntity.getTotalPrice().compareTo(ORDER_MAXIMUM_AMOUNT_FOR_CANCELLATION) > 0) {
            log.error("Refund is large. Order ID: {}", orderEntity.getId());
            throw new ApiException(ExceptionErrorCode.REFUND_IS_LARGE.getCode(),
                    ExceptionErrorCode.REFUND_IS_LARGE.getMessage()
            );
        }
        OperatorEntity operatorEntity = operatorHelper.fetchOperatorEntity(baseOrderRequestDTO.getOperatorId(),
                baseOrderRequestDTO.getStoreId());
        orderEntity.setCancelledByOperator(operatorEntity.getFirstName() + " " + operatorEntity.getLastName());
        orderHelper.saveAndUpdateWebsocket(orderEntity, OrderStatusEnum.CANCELLED_BY_STORE.name());
        return Boolean.TRUE;
    }

    private Specification<OrderEntity> searchOrFilterOrdersByStoreId(OrderQueryRequestDTO orderQueryRequestDTO) {
        return (root, query, cb) -> {
            Join<OrderEntity, CustomerEntity> customer = root.join("customer", JoinType.LEFT);
            List<Predicate> predicates = new ArrayList<>();
            String searchTerm = orderQueryRequestDTO.getSearchTerm();
            List<String> statuses = orderQueryRequestDTO.getStatuses();
            String category = orderQueryRequestDTO.getCategory();
            if (searchTerm != null && !searchTerm.isBlank()) {
                String lowerCaseSearchTerm = searchTerm.toLowerCase(Locale.ROOT);
                Predicate orderNumber = cb.like(cb.lower(root.get("orderNumber")), "%" + lowerCaseSearchTerm + "%");
                Predicate firstName = cb.like(cb.lower(customer.get("firstName")), lowerCaseSearchTerm + "%");
                Predicate lastName = cb.like(cb.lower(customer.get("lastName")), lowerCaseSearchTerm + "%");
                Predicate fullName = cb.like(cb.concat(cb.concat(cb.lower(customer.get("firstName")), " "),
                        cb.lower(customer.get("lastName"))), lowerCaseSearchTerm + "%");
                Predicate email = cb.like(cb.lower(customer.get("email")), lowerCaseSearchTerm + "%");
                Predicate phone = cb.like(customer.get("phone"), "%" + lowerCaseSearchTerm + "%");
                predicates.add(cb.or(orderNumber, firstName, lastName, fullName, email, phone));
            }
            if (statuses != null && !statuses.isEmpty()) {
                predicates.add(root.get("status").in(statuses));
            }
            if (category != null && !category.isBlank()) {
                Subquery<Long> subquery = query.subquery(Long.class);
                Root<OrderItemEntity> orderItemEntityRoot = subquery.from(OrderItemEntity.class);
                subquery.select(cb.literal(1L));
                subquery.where(cb.equal(orderItemEntityRoot.get("order"), root), cb.equal(orderItemEntityRoot.get("category"), category));
                predicates.add(cb.exists(subquery));
            }
            predicates.add(cb.equal(root.get("store").get("id"), orderQueryRequestDTO.getStoreId()));
            predicates.add(cb.isNotNull(root.get("orderNumber")));
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

}
