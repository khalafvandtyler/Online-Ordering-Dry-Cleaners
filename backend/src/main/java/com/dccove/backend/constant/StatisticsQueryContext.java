package com.dccove.backend.constant;

import java.time.LocalDateTime;

public record StatisticsQueryContext(
        LocalDateTime startDate,
        LocalDateTime endDate,
        LocalDateTime startUtcDate,
        LocalDateTime endUtcDate,
        String groupBy,
        String storeId,
        String storeTimeZone
) {}