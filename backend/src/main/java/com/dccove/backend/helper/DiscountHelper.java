package com.dccove.backend.helper;

import com.dccove.backend.constant.DiscountUsageLimitEnum;
import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.entity.DiscountEntity;
import com.dccove.backend.handler.ApiException;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.ZoneOffset;

@Component
public class DiscountHelper {

    public DiscountHelper() {
    }

    public void checkDiscount(DiscountEntity discountEntity) {
        LocalDateTime nowUtc = LocalDateTime.now(ZoneOffset.UTC);
        if (discountEntity.getUsageLimit().equalsIgnoreCase(DiscountUsageLimitEnum.ONCE.name()) && discountEntity.getIsUsed()) {
            throw new ApiException(ExceptionErrorCode.DISCOUNT_ALREADY_USED.getCode(),
                    ExceptionErrorCode.DISCOUNT_ALREADY_USED.getMessage());
        }
        if (discountEntity.getStartDate().isAfter(nowUtc)) {
            throw new ApiException(ExceptionErrorCode.DISCOUNT_OFFER_NOT_STARTED.getCode(),
                    ExceptionErrorCode.DISCOUNT_OFFER_NOT_STARTED.getMessage());
        }
        if (discountEntity.getEndDate().isBefore(nowUtc)) {
            throw new ApiException(ExceptionErrorCode.DISCOUNT_EXPIRED.getCode(),
                    ExceptionErrorCode.DISCOUNT_EXPIRED.getMessage());
        }
    }
}
