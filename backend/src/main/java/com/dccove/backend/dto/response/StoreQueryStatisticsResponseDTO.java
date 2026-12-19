package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;

@Getter
@Setter
@ToString
public class StoreQueryStatisticsResponseDTO {

    private Long totalOrders;

    private Long averageOrdersPerMonth;

    private Long totalOrdersInLastThirtyDays;

    private BigDecimal totalIncome;

    private BigDecimal averageIncomePerMonth;

    private BigDecimal totalIncomeInLastThirtyDays;

    private Long totalCustomers;

    private Long averageCustomersPerMonth;

    private Long totalCustomersInLastThirtyDays;

    private Long totalWebsiteViews;

    private Long averageWebsiteViewsPerMonth;

    private Long totalWebsiteViewsInLastThirtyDays;

    private Double averageReview;

    private Double averageReviewInLastThirtyDays;

    private Long averageOrderCompletionTime;

    private Long averageOrderCompletionTimeInLastThirtyDays;

}
