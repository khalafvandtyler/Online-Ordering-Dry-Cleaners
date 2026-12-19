package com.dccove.backend.helper;

import com.dccove.backend.config.StripeClientFactory;
import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.entity.StoreEntity;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.repository.StoreOrderCounterRepository;
import com.dccove.backend.repository.StoreRepository;
import com.stripe.StripeClient;
import com.stripe.exception.StripeException;
import com.stripe.model.Account;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Optional;

import static com.dccove.backend.constant.AppConstants.*;

@Component
@Slf4j
public class StoreHelper {

    private final StoreRepository storeRepository;
    private final StoreOrderCounterRepository storeOrderCounterRepository;
    private final SupportedCountriesHelper supportedCountriesHelper;
    private final StripeClientFactory stripeClientFactory;;

    public StoreHelper(StoreRepository storeRepository,
                       StoreOrderCounterRepository storeOrderCounterRepository,
                       SupportedCountriesHelper supportedCountriesHelper,
                       StripeClientFactory stripeClientFactory) {
        this.storeRepository = storeRepository;
        this.storeOrderCounterRepository = storeOrderCounterRepository;
        this.supportedCountriesHelper = supportedCountriesHelper;
        this.stripeClientFactory = stripeClientFactory;
    }

    @Transactional(readOnly = true)
    public StoreEntity fetchStoreEntity(String storeId) {
        return storeRepository.findById(storeId)
                .orElseThrow(() -> new ApiException(
                        ExceptionErrorCode.STORE_NOT_FOUND.getCode(),
                        ExceptionErrorCode.STORE_NOT_FOUND.getMessage()
                ));
    }

    @Transactional
    public Long incrementAndGetNextOrderNumber(String storeId) {
        return storeOrderCounterRepository.incrementAndGetNextOrderNumber(storeId);
    }

    public boolean isStoreOpenAt(StoreEntity store, LocalDateTime dateTime) {
        if (store == null || dateTime == null) {
            return false;
        }
        LocalTime time = dateTime.toLocalTime();
        DayOfWeek dayOfWeek = dateTime.getDayOfWeek();
        return store.getBusinessHours().stream()
                .filter(businessHour -> dayOfWeek.name().equalsIgnoreCase(businessHour.getDayOfWeek()))
                .filter(businessHour -> businessHour.getOpenTime() != null
                                && businessHour.getCloseTime() != null)
                .anyMatch(businessHour -> {
                    LocalTime effectiveOpen = LocalTime
                            .parse(businessHour.getOpenTime(), TIME_FORMATTER)
                            .plusMinutes(STORE_MINIMUM_MINUTES_AFTER_OPENING);

                    LocalTime effectiveClose = LocalTime
                            .parse(businessHour.getCloseTime(), TIME_FORMATTER)
                            .minusMinutes(STORE_MINIMUM_MINUTES_BEFORE_CLOSING);

                    return !time.isBefore(effectiveOpen)
                            && !time.isAfter(effectiveClose);
                });
    }
}
