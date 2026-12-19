package com.dccove.backend.service.impl;

import com.dccove.backend.constant.DiscountTypeEnum;
import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.constant.SalesChannelEnum;
import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.DiscountQueryResponseDTO;
import com.dccove.backend.entity.DiscountEntity;
import com.dccove.backend.entity.StoreEntity;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.helper.DiscountHelper;
import com.dccove.backend.helper.StoreHelper;
import com.dccove.backend.mapper.DiscountMapper;
import com.dccove.backend.repository.DiscountRepository;
import com.dccove.backend.service.DiscountService;
import com.dccove.backend.util.CalendarUtil;
import com.dccove.backend.util.RandomLetterGeneratorUtil;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.function.Consumer;

import static com.dccove.backend.constant.AppConstants.UPDATED_TIME_DATABASE_ATTRIBUTE;

@Service
public class DiscountServiceImpl implements DiscountService {

    private static final int MAX_RETRY = 1000000;

    private final DiscountRepository discountRepository;
    private final StoreHelper storeHelper;
    private final DiscountMapper discountMapper;
    private final DiscountHelper discountHelper;

    public DiscountServiceImpl(DiscountRepository discountRepository,
                               StoreHelper storeHelper,
                               DiscountMapper discountMapper,
                               DiscountHelper discountHelper) {
        this.discountRepository = discountRepository;
        this.storeHelper = storeHelper;
        this.discountMapper = discountMapper;
        this.discountHelper = discountHelper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public String addDiscount(DiscountAddRequestDTO discountAddRequestDTO) {
        String storeId = discountAddRequestDTO.getStoreId();
        StoreEntity storeEntity = storeHelper.fetchStoreEntity(storeId);
        DiscountEntity discountEntity = discountMapper.toEntity(discountAddRequestDTO);
        validateDiscount(discountEntity);
        String discountCode = null;
        for (int attempt = 0; attempt < MAX_RETRY; attempt++) {
            discountCode = RandomLetterGeneratorUtil.generateRandomDigitsSeparatedWithHyphen(10, true);
            if (!doesDiscountCodeExist(discountCode, storeId)) {
                break;
            }
        }
        if (doesDiscountCodeExist(discountCode, storeId)) {
            throw new ApiException(ExceptionErrorCode.INTERNAL_SERVER_ERROR.getCode(),
                    ExceptionErrorCode.INTERNAL_SERVER_ERROR.getMessage());
        }
        discountEntity.setCode(discountCode);
        discountEntity.setSalesChannel(SalesChannelEnum.ONLINE.name());
        discountEntity.setStore(storeEntity);
        discountEntity.setStartDate(CalendarUtil.convertToUtc(discountEntity.getStartDate(), storeEntity.getTimeZone()));
        discountEntity.setEndDate(CalendarUtil.convertToUtc(discountEntity.getEndDate(), storeEntity.getTimeZone()));
        DiscountEntity savedDiscountEntity = discountRepository.saveAndFlush(discountEntity);
        return savedDiscountEntity.getId();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public String editDiscount(DiscountModifyRequestDTO discountModifyRequestDTO) {
        DiscountEntity discountEntity = fetchDiscountEntity(discountModifyRequestDTO.getId(),
                discountModifyRequestDTO.getStoreId());
        String storeTimezone = discountEntity.getStore().getTimeZone();
        // These conversions have to be done before the mapper updates the entity
        convertDateToUtcIfChanged(discountModifyRequestDTO.getStartDate(), discountEntity.getStartDate(), storeTimezone,
                discountEntity::setStartDate, discountModifyRequestDTO::setStartDate);
        convertDateToUtcIfChanged(discountModifyRequestDTO.getEndDate(), discountEntity.getEndDate(), storeTimezone,
                discountEntity::setEndDate, discountModifyRequestDTO::setEndDate);
        discountMapper.updateFromDto(discountModifyRequestDTO, discountEntity);
        validateDiscount(discountEntity);
        DiscountEntity savedDiscountEntity = discountRepository.saveAndFlush(discountEntity);
        return savedDiscountEntity.getId();
    }

    @Override
    @Transactional(readOnly = true)
    public List<DiscountQueryResponseDTO> queryOrSearchDiscounts(DiscountQueryRequestDTO discountQueryRequestDTO) {
        List<DiscountEntity> discountEntities;
        boolean isSearchingOrFiltering = (discountQueryRequestDTO.getSearchTerm() != null &&
                !discountQueryRequestDTO.getSearchTerm().isBlank()) ||
                (discountQueryRequestDTO.getType() != null && !discountQueryRequestDTO.getType().isBlank()) ||
                (discountQueryRequestDTO.getUsageLimit() != null && !discountQueryRequestDTO.getUsageLimit().isBlank());
        if (isSearchingOrFiltering) {
            discountEntities = discountRepository.findAll(searchOrFilterDiscountsByStoreId(discountQueryRequestDTO),
                    Sort.by(Sort.Direction.DESC, UPDATED_TIME_DATABASE_ATTRIBUTE));
        } else {
            discountEntities = discountRepository.findAllByStoreId(discountQueryRequestDTO.getStoreId(),
                    Sort.by(Sort.Direction.DESC, UPDATED_TIME_DATABASE_ATTRIBUTE));
        }
        List<DiscountQueryResponseDTO> response = discountMapper.toDtoList(discountEntities);
        String storeTimezone = null;
        if (discountEntities != null && !discountEntities.isEmpty() && discountEntities.getFirst().getStore() != null) {
            storeTimezone = discountEntities.getFirst().getStore().getTimeZone();
        }
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        LocalDateTime startDate;
        LocalDateTime endDate;
        for (DiscountQueryResponseDTO discountQueryResponseDTO : response) {
            startDate = discountQueryResponseDTO.getStartDate();
            endDate = discountQueryResponseDTO.getEndDate();
            discountQueryResponseDTO.setIsUpcoming(startDate != null && now.isBefore(startDate));
            discountQueryResponseDTO.setIsExpired(endDate != null && now.isAfter(endDate));
            discountQueryResponseDTO.setStartDate(CalendarUtil.convertFromUtc(startDate, storeTimezone));
            discountQueryResponseDTO.setEndDate(CalendarUtil.convertFromUtc(endDate, storeTimezone));
        }
        return response;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean deleteDiscount(BaseDiscountRequestDTO baseDiscountRequestDTO) {
        discountRepository.deleteByIdAndStoreId(baseDiscountRequestDTO.getId(), baseDiscountRequestDTO.getStoreId());
        return Boolean.TRUE;
    }

    @Override
    @Transactional(readOnly = true)
    public DiscountQueryResponseDTO queryOnlineDiscountByCode(DiscountQueryByCodeRequestDTO discountQueryByCodeRequestDTO) {
        DiscountEntity discountEntity = discountRepository.findByCodeAndStoreId(
                discountQueryByCodeRequestDTO.getCode().toUpperCase(), discountQueryByCodeRequestDTO.getStoreId())
                .orElseThrow(() -> new ApiException(ExceptionErrorCode.DISCOUNT_NOT_FOUND.getCode(),
                        ExceptionErrorCode.DISCOUNT_NOT_FOUND.getMessage()
                ));
        discountHelper.checkDiscount(discountEntity);
        return discountMapper.toDto(discountEntity);
    }

    private boolean doesDiscountCodeExist(String discountCode, String storeId) {
        return discountRepository.existsByCodeAndStoreId(discountCode, storeId);
    }

    private Specification<DiscountEntity> searchOrFilterDiscountsByStoreId(DiscountQueryRequestDTO discountQueryRequestDTO) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            String searchTerm = discountQueryRequestDTO.getSearchTerm();
            if (searchTerm != null && !searchTerm.isBlank()) {
                String lowerCaseSearchTerm = searchTerm.toLowerCase(Locale.ROOT);
                Predicate codePredicate = cb.like(cb.lower(root.get("code")), lowerCaseSearchTerm + "%");
                Predicate amountPredicate = cb.like(cb.toString(root.get("amount")), lowerCaseSearchTerm + "%");
                predicates.add(cb.or(codePredicate, amountPredicate));
            }
            if (discountQueryRequestDTO.getType() != null && !discountQueryRequestDTO.getType().isBlank()) {
                predicates.add(cb.equal(root.get("type"), discountQueryRequestDTO.getType()));
            }
            if (discountQueryRequestDTO.getUsageLimit() != null && !discountQueryRequestDTO.getUsageLimit().isBlank()) {
                predicates.add(cb.equal(root.get("usageLimit"), discountQueryRequestDTO.getUsageLimit()));
            }
            predicates.add(cb.equal(root.get("store").get("id"), discountQueryRequestDTO.getStoreId()));
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private DiscountEntity fetchDiscountEntity(String discountId, String storeId) {
        Optional<DiscountEntity> discountEntity = discountRepository.findByIdAndStoreId(discountId, storeId);
        if (discountEntity.isEmpty()) {
            throw new ApiException(ExceptionErrorCode.DISCOUNT_NOT_FOUND.getCode(), ExceptionErrorCode.DISCOUNT_NOT_FOUND.getMessage());
        }
        return discountEntity.get();
    }

    private void validateDiscount(DiscountEntity discount) {
        validateAmount(discount.getAmount());
        if (isPercentage(discount) && discount.getAmount().compareTo(BigDecimal.valueOf(90)) > 0) {
            throwIllegalArgumentError();
        }
        validateDateRange(discount.getStartDate(), discount.getEndDate());
    }

    private void validateAmount(BigDecimal amount) {
        if (isZeroOrNegative(amount) || hasMoreThanTwoDecimals(amount) ||
                amount.compareTo(BigDecimal.valueOf(1000000000)) > 0) {
            throwIllegalArgumentError();
        }
    }

    private boolean isZeroOrNegative(BigDecimal value) {
        return value.compareTo(BigDecimal.ZERO) <= 0;
    }

    private boolean hasMoreThanTwoDecimals(BigDecimal value) {
        return value.scale() > 2;
    }

    private boolean isPercentage(DiscountEntity discount) {
        return DiscountTypeEnum.PERCENTAGE.name().equalsIgnoreCase(discount.getType());
    }

    private void validateDateRange(LocalDateTime start, LocalDateTime end) {
        if (start.isAfter(end)) {
            throwIllegalArgumentError();
        }
    }

    private void throwIllegalArgumentError() {
        throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage());
    }

    private void convertDateToUtcIfChanged(LocalDateTime updatedDate, LocalDateTime currentDate, String timeZone,
                                     Consumer<LocalDateTime> entitySetter, Consumer<LocalDateTime> dtoNullifier) {
        if (updatedDate != null && !updatedDate.isEqual(currentDate)) {
            entitySetter.accept(CalendarUtil.convertToUtc(updatedDate, timeZone));
            dtoNullifier.accept(null);
        }
    }

}
