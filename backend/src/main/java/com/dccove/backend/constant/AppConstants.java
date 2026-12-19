package com.dccove.backend.constant;

import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;

public final class AppConstants {

    private AppConstants() {
        // prevent instantiation
    }

    public static final String UPDATED_TIME_DATABASE_ATTRIBUTE = "updatedTime";

    public static final String CPU_BOUND_ASYNC_EXECUTOR = "CPU_BOUND_ASYNC_EXECUTOR";

    public static final String IO_BOUND_ASYNC_EXECUTOR = "IO_BOUND_ASYNC_EXECUTOR";

    public static final Long DEFAULT_OPERATOR_SESSION_LENGTH_IN_DAYS = 3L;

    public static final BigDecimal DCCOVE_COMMISSION_RATE = new BigDecimal("0.20");

    public static final Long VERIFICATION_CODE_MAX_ATTEMPTS = 5L;

    public static final Integer ORDER_ITEM_QUANTITIES_MAX = 40;

    public static final String ACCOUNT_ID_PREFIX = "_ACCOUNT_ID:";

    public static final BigDecimal MINIMUM_ORDER_AMOUNT = BigDecimal.TEN;

    public static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    public static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");

    public static final Integer STORE_MINIMUM_MINUTES_AFTER_OPENING = 30;

    public static final Integer STORE_MINIMUM_MINUTES_BEFORE_CLOSING = 90;

    public static final BigDecimal ORDER_MAXIMUM_AMOUNT_FOR_CANCELLATION = BigDecimal.valueOf(2000);

}
