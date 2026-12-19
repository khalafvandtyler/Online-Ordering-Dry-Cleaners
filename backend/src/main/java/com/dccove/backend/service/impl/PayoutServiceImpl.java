package com.dccove.backend.service.impl;

import com.dccove.backend.constant.TransferStatusEnum;
import com.dccove.backend.dto.request.PayoutQueryRequestDTO;
import com.dccove.backend.dto.response.PayoutQueryResponseDTO;
import com.dccove.backend.entity.OrderEntity;
import com.dccove.backend.handler.PagedApiResponse;
import com.dccove.backend.helper.StripeHelper;
import com.dccove.backend.helper.SupportedCountriesHelper;
import com.dccove.backend.repository.OrderRepository;
import com.dccove.backend.service.PayoutService;
import com.dccove.backend.util.CalendarUtil;
import com.stripe.model.Transfer;
import jakarta.persistence.criteria.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;

@Service
@Slf4j
public class PayoutServiceImpl implements PayoutService {

    private final OrderRepository orderRepository;
    private final SupportedCountriesHelper supportedCountriesHelper;
    private final StripeHelper stripeHelper;

    public PayoutServiceImpl(OrderRepository orderRepository,
                             SupportedCountriesHelper supportedCountriesHelper,
                             StripeHelper stripeHelper) {
        this.orderRepository = orderRepository;
        this.supportedCountriesHelper = supportedCountriesHelper;
        this.stripeHelper = stripeHelper;
    }

    @Override
    @Transactional(readOnly = true)
    public PagedApiResponse<PayoutQueryResponseDTO> queryPayouts(PayoutQueryRequestDTO payoutQueryRequestDTO) {
        Pageable pageable = PageRequest.of(payoutQueryRequestDTO.getPageNumber() - 1,
                payoutQueryRequestDTO.getPageSize(), Sort.by(Sort.Direction.DESC, "orderNumber"));
        boolean isSearchingOrFiltering = (payoutQueryRequestDTO.getSearchTerm() != null &&
                !payoutQueryRequestDTO.getSearchTerm().isBlank()) ||
                (payoutQueryRequestDTO.getStatus() != null && !payoutQueryRequestDTO.getStatus().isBlank());
        Page<OrderEntity> ordersPage;
        if (isSearchingOrFiltering) {
            ordersPage = orderRepository.findAll(searchOrdersByStoreId(payoutQueryRequestDTO), pageable);
        } else {
            ordersPage = orderRepository.findAllByStoreIdAndOrderNumberIsNotNullAndCompletedAtStoreIsNotNull(payoutQueryRequestDTO.getStoreId(), pageable);
        }
        if (ordersPage == null || ordersPage.getContent().isEmpty()) {
            return PagedApiResponse.ok(Collections.emptyList(), 0, 0, 0, 0, true);
        }
        List<PayoutQueryResponseDTO> payoutQueryResponseDTOList = getPayoutQueryResponseDTOS(ordersPage);
        return PagedApiResponse.ok(payoutQueryResponseDTOList, ordersPage.getNumber(), ordersPage.getSize(), ordersPage.getTotalElements(),
                ordersPage.getTotalPages(), ordersPage.isLast());
    }

    private List<PayoutQueryResponseDTO> getPayoutQueryResponseDTOS(Page<OrderEntity> ordersPage) {
        List<PayoutQueryResponseDTO> payoutQueryResponseDTOList = new ArrayList<>();
        if (ordersPage == null || ordersPage.getContent().isEmpty()) {
            return payoutQueryResponseDTOList;
        }
        String region = supportedCountriesHelper.getRegionCode(ordersPage.getContent().getFirst().getStore().getAddress().getCountry());
        String transferStatus = null;
        for (OrderEntity orderEntity : ordersPage.getContent()) {
            PayoutQueryResponseDTO payoutQueryResponseDTO = new PayoutQueryResponseDTO();
            payoutQueryResponseDTO.setAmount(orderEntity.getStorePayout());
            payoutQueryResponseDTO.setCurrency(orderEntity.getCurrency());
            payoutQueryResponseDTO.setOrderNumber(orderEntity.getOrderNumber());
            payoutQueryResponseDTO.setInitiatedAt(CalendarUtil.convertFromUtc(orderEntity.getTransferInitiatedAt(),
                    orderEntity.getStore().getTimeZone()));
            transferStatus = TransferStatusEnum.SENT.name();
            if (orderEntity.getTransferId() != null) {
                try {
                    Transfer transfer = stripeHelper.getTransfer(orderEntity.getTransferId(), region);
                    if (transfer != null && transfer.getAmountReversed() != null) {
                        if (transfer.getAmount().equals(transfer.getAmountReversed())) {
                            transferStatus = TransferStatusEnum.REVERSED.name();
                        } else if (transfer.getAmountReversed() > 0) {
                            transferStatus = TransferStatusEnum.PARTIALLY_REVERSED.name();
                        }
                    }
                } catch (Exception exception) {
                    log.error("Failed to get transfer, transfer ID: {}", orderEntity.getTransferId(), exception);
                }
            } else {
                transferStatus = TransferStatusEnum.UPCOMING.name();
            }
            payoutQueryResponseDTO.setStatus(transferStatus);
            payoutQueryResponseDTOList.add(payoutQueryResponseDTO);
        }
        return payoutQueryResponseDTOList;
    }

    private Specification<OrderEntity> searchOrdersByStoreId(PayoutQueryRequestDTO payoutQueryRequestDTO) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            String searchTerm = payoutQueryRequestDTO.getSearchTerm();
            String status = payoutQueryRequestDTO.getStatus();
            if (searchTerm != null && !searchTerm.isBlank()) {
                Predicate orderNumber = cb.like(cb.lower(root.get("orderNumber")), "%" +  searchTerm.toLowerCase(Locale.ROOT) + "%");
                predicates.add(orderNumber);
            }
            if (status != null && !status.isBlank()) {
                switch (TransferStatusEnum.valueOf(status)) {
                    case SENT:
                        predicates.add(cb.isNotNull(root.get("transferId")));
                        break;
                    case UPCOMING:
                        predicates.add(cb.isNull(root.get("transferId")));
                        break;
                }
            }
            predicates.add(cb.equal(root.get("store").get("id"), payoutQueryRequestDTO.getStoreId()));
            predicates.add(cb.isNotNull(root.get("orderNumber")));
            predicates.add(cb.isNotNull(root.get("completedAtStore")));
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

}
