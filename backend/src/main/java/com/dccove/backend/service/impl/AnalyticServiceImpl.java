package com.dccove.backend.service.impl;

import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.constant.StatisticsQueryContext;
import com.dccove.backend.dto.request.BaseRequestDTO;
import com.dccove.backend.dto.request.BaseQueryStatisticsRequestDTO;
import com.dccove.backend.dto.response.*;
import com.dccove.backend.entity.StoreEntity;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.helper.OnboardingHelper;
import com.dccove.backend.helper.StoreHelper;
import com.dccove.backend.repository.OrderRepository;
import com.dccove.backend.repository.ReviewRepository;
import com.dccove.backend.repository.WebsiteVisitRepository;
import com.dccove.backend.service.AnalyticService;
import com.dccove.backend.util.CalendarUtil;
import com.stripe.exception.StripeException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AnalyticServiceImpl implements AnalyticService {

    @Value("${dccove.application.url:https://www.dccove.com}")
    private String dccoveApplicationUrl;

    private final OrderRepository orderRepository;
    private final ReviewRepository reviewRepository;
    private final StoreHelper storeHelper;
    private final WebsiteVisitRepository websiteVisitRepository;
    private final OnboardingHelper onboardingHelper;

    public AnalyticServiceImpl(OrderRepository orderRepository,
                               ReviewRepository reviewRepository,
                               StoreHelper storeHelper,
                               WebsiteVisitRepository websiteVisitRepository,
                               OnboardingHelper onboardingHelper) {
        this.orderRepository = orderRepository;
        this.reviewRepository = reviewRepository;
        this.storeHelper = storeHelper;
        this.websiteVisitRepository = websiteVisitRepository;
        this.onboardingHelper = onboardingHelper;
    }

    @Override
    @Transactional(readOnly = true)
    public StoreQueryStatisticsResponseDTO queryStoreStatistics(BaseRequestDTO baseRequestDTO) {
        String storeId = baseRequestDTO.getStoreId();
        StoreEntity storeEntity = storeHelper.fetchStoreEntity(storeId);
        String storeTimeZone = storeEntity.getTimeZone();
        Long activeMonthsWithOrders = orderRepository.countActiveMonthsWithOrders(storeId, storeTimeZone);
        if (activeMonthsWithOrders == null) {
            activeMonthsWithOrders = 0L;
        }
        Long activeMonthsWithWebsiteVisits = websiteVisitRepository.countActiveMonthsWithWebsiteVisits(storeId, storeTimeZone);
        if (activeMonthsWithWebsiteVisits == null) {
            activeMonthsWithWebsiteVisits = 0L;
        }
        LocalDateTime thirtyDaysAgoUtc = CalendarUtil.convertToUtc(
                LocalDate.now(ZoneId.of(storeTimeZone)).minusDays(30).atStartOfDay(), storeTimeZone);

        // Orders
        Long totalOrders = orderRepository.countByStoreIdAndCompletedAtStoreIsNotNull(storeId);
        if (totalOrders == null) {
            totalOrders = 0L;
        }
        Long averageOrdersPerMonth = activeMonthsWithOrders == 0 ? 0 : Math.round((double) totalOrders / activeMonthsWithOrders);
        Long totalOrdersInLastThirtyDays = orderRepository.countOrdersInLastThirtyDays(storeId, thirtyDaysAgoUtc);
        if (totalOrdersInLastThirtyDays == null) {
            totalOrdersInLastThirtyDays = 0L;
        }

        // Income or Sales
        BigDecimal totalIncome = orderRepository.sumStorePayoutByStoreId(storeId);
        if (totalIncome == null) {
            totalIncome = BigDecimal.ZERO;
        }
        totalIncome = totalIncome.setScale(2, RoundingMode.HALF_UP);
        BigDecimal averageIncomePerMonth = activeMonthsWithOrders == 0 ? BigDecimal.ZERO
                : totalIncome.divide(BigDecimal.valueOf(activeMonthsWithOrders), 2, RoundingMode.HALF_UP);
        BigDecimal totalIncomeInLastThirtyDays = orderRepository.sumStorePayoutInLastThirtyDays(storeId, thirtyDaysAgoUtc);
        if (totalIncomeInLastThirtyDays == null) {
            totalIncomeInLastThirtyDays = BigDecimal.ZERO;
        }
        totalIncomeInLastThirtyDays = totalIncomeInLastThirtyDays.setScale(2, RoundingMode.HALF_UP);

        // Customers
        Long totalCustomers = orderRepository.countDistinctCustomersByStoreId(storeId);
        if (totalCustomers == null) {
            totalCustomers = 0L;
        }
        Long averageCustomersPerMonth = activeMonthsWithOrders == 0 ? 0 : Math.round((double) totalCustomers / activeMonthsWithOrders);
        Long totalCustomersInLastThirtyDays = orderRepository.countDistinctCustomersInLastThirtyDays(storeId, thirtyDaysAgoUtc);
        if (totalCustomersInLastThirtyDays == null) {
            totalCustomersInLastThirtyDays = 0L;
        }

        // Website Views
        Long totalWebsiteViews = websiteVisitRepository.countByStoreId(storeId);
        if (totalWebsiteViews == null) {
            totalWebsiteViews = 0L;
        }
        Long averageWebsiteViewsPerMonth = activeMonthsWithWebsiteVisits == 0 ? 0 : Math.round((double) totalWebsiteViews / activeMonthsWithWebsiteVisits);
        Long totalWebsiteViewsInLastThirtyDays = websiteVisitRepository.countWebsiteViewsInLastThirtyDays(storeId, thirtyDaysAgoUtc);
        if (totalWebsiteViewsInLastThirtyDays == null) {
            totalWebsiteViewsInLastThirtyDays = 0L;
        }

        // Reviews
        Double averageReview = reviewRepository.calculateAverageReviewByStoreId(storeId);
        if (averageReview == null) {
            averageReview = 0.0;
        }
        averageReview = BigDecimal.valueOf(averageReview).setScale(1, RoundingMode.HALF_UP).doubleValue();
        Double averageReviewInLastThirtyDays = reviewRepository.calculateAverageReviewInLastThirtyDays(storeId, thirtyDaysAgoUtc);
        if (averageReviewInLastThirtyDays == null) {
            averageReviewInLastThirtyDays = 0.0;
        }
        averageReviewInLastThirtyDays = BigDecimal.valueOf(averageReviewInLastThirtyDays).setScale(1, RoundingMode.HALF_UP).doubleValue();

        // Order Completion Time
        Long averageOrderCompletionDays = orderRepository.getAverageCompletionDays(storeId);
        if (averageOrderCompletionDays == null) {
            averageOrderCompletionDays = 0L;
        }
        Long averageOrderCompletionDaysInLastThirtyDays = orderRepository.getAverageCompletionDaysInLastThirtyDays(storeId, thirtyDaysAgoUtc);
        if (averageOrderCompletionDaysInLastThirtyDays == null) {
            averageOrderCompletionDaysInLastThirtyDays = 0L;
        }

        StoreQueryStatisticsResponseDTO response = new StoreQueryStatisticsResponseDTO();
        response.setTotalOrders(totalOrders);
        response.setAverageOrdersPerMonth(averageOrdersPerMonth);
        response.setTotalOrdersInLastThirtyDays(totalOrdersInLastThirtyDays);
        response.setTotalIncome(totalIncome);
        response.setAverageIncomePerMonth(averageIncomePerMonth);
        response.setTotalIncomeInLastThirtyDays(totalIncomeInLastThirtyDays);
        response.setTotalCustomers(totalCustomers);
        response.setAverageCustomersPerMonth(averageCustomersPerMonth);
        response.setTotalCustomersInLastThirtyDays(totalCustomersInLastThirtyDays);
        response.setTotalWebsiteViews(totalWebsiteViews);
        response.setAverageWebsiteViewsPerMonth(averageWebsiteViewsPerMonth);
        response.setTotalWebsiteViewsInLastThirtyDays(totalWebsiteViewsInLastThirtyDays);
        response.setAverageReview(averageReview);
        response.setAverageReviewInLastThirtyDays(averageReviewInLastThirtyDays);
        response.setAverageOrderCompletionTime(averageOrderCompletionDays);
        response.setAverageOrderCompletionTimeInLastThirtyDays(averageOrderCompletionDaysInLastThirtyDays);
        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public List<BaseQueryStatisticsResponseDTO> queryOrdersStatistics(BaseQueryStatisticsRequestDTO baseQueryStatisticsRequestDTO) {
        StatisticsQueryContext queryContext = prepareQueryContext(baseQueryStatisticsRequestDTO);
        List<BaseQueryStatisticsResponseDTO> dbResult;
        List<BaseQueryStatisticsResponseDTO> result = new ArrayList<>();
        result = switch (queryContext.groupBy()) {
            case "YEAR" -> {
                dbResult = orderRepository.countOrdersGroupedByYear(queryContext.startUtcDate(),
                                queryContext.endUtcDate(), queryContext.storeId(), queryContext.storeTimeZone())
                        .stream()
                        .map(row -> new BaseQueryStatisticsResponseDTO(
                                ((Number) row[0]).intValue(),
                                ((Number) row[1]).longValue()
                        ))
                        .toList();
                yield addZeroCountForEmptyTimeSlots(dbResult, queryContext.startDate(), queryContext.endDate(), queryContext.groupBy());
            }
            case "MONTH" -> {
                dbResult = orderRepository.countOrdersGroupedByYearMonth(queryContext.startUtcDate(),
                                queryContext.endUtcDate(), queryContext.storeId(), queryContext.storeTimeZone())
                        .stream()
                        .map(row -> new BaseQueryStatisticsResponseDTO(
                                ((Number) row[0]).intValue(),
                                ((Number) row[1]).intValue(),
                                ((Number) row[2]).longValue()
                        ))
                        .toList();
                yield addZeroCountForEmptyTimeSlots(dbResult, queryContext.startDate(), queryContext.endDate(), queryContext.groupBy());
            }
            case "DAY" -> {
                dbResult =  orderRepository.countOrdersGroupedByYearMonthDay(queryContext.startUtcDate(),
                                queryContext.endUtcDate(), queryContext.storeId(), queryContext.storeTimeZone())
                        .stream()
                        .map(row -> new BaseQueryStatisticsResponseDTO(
                                ((Number) row[0]).intValue(),
                                ((Number) row[1]).intValue(),
                                ((Number) row[2]).intValue(),
                                ((Number) row[3]).longValue()
                        ))
                        .toList();
                yield addZeroCountForEmptyTimeSlots(dbResult, queryContext.startDate(), queryContext.endDate(), queryContext.groupBy());
            }
            default -> result;
        };
        return result;
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderQueryIncomeResponseDTO> queryOrdersIncome(BaseQueryStatisticsRequestDTO baseQueryStatisticsRequestDTO) {
        StatisticsQueryContext queryContext = prepareQueryContext(baseQueryStatisticsRequestDTO);
        List<OrderQueryIncomeResponseDTO> dbResult;
        List<OrderQueryIncomeResponseDTO> result = new ArrayList<>();
        result = switch (queryContext.groupBy()) {
            case "YEAR" -> {
                dbResult = orderRepository.calculateStoreTotalIncomeGroupedByYear(queryContext.startUtcDate(),
                                queryContext.endUtcDate(), queryContext.storeId(), queryContext.storeTimeZone())
                        .stream()
                        .map(row -> new OrderQueryIncomeResponseDTO(
                                ((Number) row[0]).intValue(),
                                BigDecimal.valueOf(((Number) row[1]).doubleValue())
                        ))
                        .toList();
                yield addZeroIncomeForEmptyTimeSlots(dbResult, queryContext.startDate(), queryContext.endDate(), queryContext.groupBy());
            }
            case "MONTH" -> {
                dbResult = orderRepository.calculateStoreTotalIncomeGroupedByYearMonth(queryContext.startUtcDate(),
                                queryContext.endUtcDate(), queryContext.storeId(), queryContext.storeTimeZone())
                        .stream()
                        .map(row -> new OrderQueryIncomeResponseDTO(
                                ((Number) row[0]).intValue(),
                                ((Number) row[1]).intValue(),
                                BigDecimal.valueOf(((Number) row[2]).doubleValue())
                        ))
                        .toList();
                yield addZeroIncomeForEmptyTimeSlots(dbResult, queryContext.startDate(), queryContext.endDate(), queryContext.groupBy());
            }
            case "DAY" -> {
                dbResult = orderRepository.calculateStoreTotalIncomeGroupedByYearMonthDay(queryContext.startUtcDate(),
                                queryContext.endUtcDate(), queryContext.storeId(), queryContext.storeTimeZone())
                        .stream()
                        .map(row -> new OrderQueryIncomeResponseDTO(
                                ((Number) row[0]).intValue(),
                                ((Number) row[1]).intValue(),
                                ((Number) row[2]).intValue(),
                                BigDecimal.valueOf(((Number) row[3]).doubleValue())
                        ))
                        .toList();
                yield addZeroIncomeForEmptyTimeSlots(dbResult, queryContext.startDate(), queryContext.endDate(), queryContext.groupBy());
            }
            default -> result;
        };
        return result;
    }

    @Override
    @Transactional(readOnly = true)
    public CustomerOrderCountQueryResponseDTO queryCustomerOrderCount(BaseRequestDTO baseRequestDTO) {
        Object[] r = orderRepository.getCustomerOrderCounts(baseRequestDTO.getStoreId());
        Object[] values = (Object[]) r[0];
        CustomerOrderCountQueryResponseDTO customerOrderCountQueryResponseDTO = new CustomerOrderCountQueryResponseDTO();
        customerOrderCountQueryResponseDTO.setFirstTimeOrder(((Number) values[0]).longValue());
        customerOrderCountQueryResponseDTO.setSecondTimeOrder(((Number) values[1]).longValue());
        customerOrderCountQueryResponseDTO.setThirdTimeOrder(((Number) values[2]).longValue());
        customerOrderCountQueryResponseDTO.setFourthTimeOrder(((Number) values[3]).longValue());
        customerOrderCountQueryResponseDTO.setFifthPlusOrder(((Number) values[4]).longValue());
        return customerOrderCountQueryResponseDTO;
    }

    @Override
    @Transactional(readOnly = true)
    public ReviewStatisticsQueryResponseDTO queryReviewStatistics(BaseRequestDTO baseRequestDTO) {
        return reviewRepository.queryReviewStatistics(baseRequestDTO.getStoreId());
    }

    @Override
    @Transactional(readOnly = true)
    public List<BaseQueryStatisticsResponseDTO> queryAverageOrderCompletionTime(BaseQueryStatisticsRequestDTO baseQueryStatisticsRequestDTO) {
        StatisticsQueryContext queryContext = prepareQueryContext(baseQueryStatisticsRequestDTO);
        List<BaseQueryStatisticsResponseDTO> dbResult;
        List<BaseQueryStatisticsResponseDTO> result = new ArrayList<>();
        result = switch (queryContext.groupBy()) {
            case "YEAR" -> {
                dbResult = orderRepository.avgOrderCompletionTimeGroupedByYear(queryContext.startUtcDate(),
                                queryContext.endUtcDate(), queryContext.storeId(), queryContext.storeTimeZone())
                        .stream()
                        .map(row -> new BaseQueryStatisticsResponseDTO(
                                ((Number) row[0]).intValue(),
                                row[1] == null ? 0L : ((Number) row[1]).longValue()
                        ))
                        .toList();
                yield dbResult;
            }
            case "MONTH" -> {
                dbResult = orderRepository.avgOrderCompletionTimeGroupedByYearMonth(queryContext.startUtcDate(),
                                queryContext.endUtcDate(), queryContext.storeId(), queryContext.storeTimeZone())
                        .stream()
                        .map(row -> new BaseQueryStatisticsResponseDTO(
                                ((Number) row[0]).intValue(),
                                ((Number) row[1]).intValue(),
                                row[2] == null ? 0L : ((Number) row[2]).longValue()
                        ))
                        .toList();
                yield dbResult;
            }
            case "DAY" -> {
                dbResult =  orderRepository.avgOrderCompletionTimeGroupedByYearMonthDay(queryContext.startUtcDate(),
                                queryContext.endUtcDate(), queryContext.storeId(), queryContext.storeTimeZone())
                        .stream()
                        .map(row -> new BaseQueryStatisticsResponseDTO(
                                ((Number) row[0]).intValue(),
                                ((Number) row[1]).intValue(),
                                ((Number) row[2]).intValue(),
                                row[3] == null ? 0L : ((Number) row[3]).longValue()
                        ))
                        .toList();
                yield dbResult;
            }
            default -> result;
        };
        return result;
    }

    @Override
    @Transactional(readOnly = true)
    public List<BaseQueryStatisticsResponseDTO> queryWebsiteVisitStatistics(BaseQueryStatisticsRequestDTO baseQueryStatisticsRequestDTO) {
        StatisticsQueryContext queryContext = prepareQueryContext(baseQueryStatisticsRequestDTO);
        List<BaseQueryStatisticsResponseDTO> dbResult;
        List<BaseQueryStatisticsResponseDTO> result = new ArrayList<>();
        result = switch (queryContext.groupBy()) {
            case "YEAR" -> {
                dbResult = websiteVisitRepository.countWebsiteViewsGroupedByYear(queryContext.startUtcDate(),
                                queryContext.endUtcDate(), queryContext.storeId(), queryContext.storeTimeZone())
                        .stream()
                        .map(row -> new BaseQueryStatisticsResponseDTO(
                                ((Number) row[0]).intValue(),
                                ((Number) row[1]).longValue()
                        ))
                        .toList();
                yield addZeroCountForEmptyTimeSlots(dbResult, queryContext.startDate(), queryContext.endDate(), queryContext.groupBy());
            }
            case "MONTH" -> {
                dbResult = websiteVisitRepository.countWebsiteViewsGroupedByYearMonth(queryContext.startUtcDate(),
                                queryContext.endUtcDate(), queryContext.storeId(), queryContext.storeTimeZone())
                        .stream()
                        .map(row -> new BaseQueryStatisticsResponseDTO(
                                ((Number) row[0]).intValue(),
                                ((Number) row[1]).intValue(),
                                ((Number) row[2]).longValue()
                        ))
                        .toList();
                yield addZeroCountForEmptyTimeSlots(dbResult, queryContext.startDate(), queryContext.endDate(), queryContext.groupBy());
            }
            case "DAY" -> {
                dbResult =  websiteVisitRepository.countWebsiteViewsGroupedByYearMonthDay(queryContext.startUtcDate(),
                                queryContext.endUtcDate(), queryContext.storeId(), queryContext.storeTimeZone())
                        .stream()
                        .map(row -> new BaseQueryStatisticsResponseDTO(
                                ((Number) row[0]).intValue(),
                                ((Number) row[1]).intValue(),
                                ((Number) row[2]).intValue(),
                                ((Number) row[3]).longValue()
                        ))
                        .toList();
                yield addZeroCountForEmptyTimeSlots(dbResult, queryContext.startDate(), queryContext.endDate(), queryContext.groupBy());
            }
            default -> result;
        };
        return result;
    }

    // Transactional with rollback is for updating the completion status of onboarding
    @Override
    @Transactional(rollbackFor = Exception.class)
    public DashboardSummaryResponseDTO queryDashboard(BaseRequestDTO baseRequestDTO) {
        String storeId = baseRequestDTO.getStoreId();
        StoreEntity storeEntity = storeHelper.fetchStoreEntity(baseRequestDTO.getStoreId());
        OngoingOrdersItemsSummaryResponseDTO ongoingOrdersItemsSummaryResponseDTO = orderRepository.getOrdersSummary(storeId);
        Long averageOrderCompletionDays = orderRepository.getAverageCompletionDays(storeId);
        // If average order completion days is null or 0, set it to 5, otherwise add 1 to it to calculate the delay
        averageOrderCompletionDays = (averageOrderCompletionDays == null || averageOrderCompletionDays.equals(0L)) ? 5L
                : averageOrderCompletionDays + 1;
        OngoingOrdersItemsSummaryResponseDTO delayedOngoingOngoingOrdersItemsSummaryResponseDTO = orderRepository.getOrdersSummaryOlderThan(
                storeId, LocalDateTime.now(ZoneOffset.UTC).minusDays(averageOrderCompletionDays));

        DashboardSummaryResponseDTO dashboardSummaryResponseDTO = new DashboardSummaryResponseDTO();
        dashboardSummaryResponseDTO.setStoreWebsiteAddress(dccoveApplicationUrl + "/store/" + storeEntity.getDccoveStoreName());
        dashboardSummaryResponseDTO.setOngoingOrdersItemsSummary(ongoingOrdersItemsSummaryResponseDTO);
        dashboardSummaryResponseDTO.setDelayedOngoingOrdersItemsSummary(delayedOngoingOngoingOrdersItemsSummaryResponseDTO);
        dashboardSummaryResponseDTO.setIsOnboardingCompleted(onboardingHelper.isOnboardingCompleted(storeEntity));
        return dashboardSummaryResponseDTO;
    }

    private StatisticsQueryContext prepareQueryContext(BaseQueryStatisticsRequestDTO baseQueryStatisticsRequestDTO) {
        LocalDateTime startDate = baseQueryStatisticsRequestDTO.getStart();
        LocalDateTime endDate = baseQueryStatisticsRequestDTO.getEnd();
        String groupBy = baseQueryStatisticsRequestDTO.getGroupBy().toUpperCase();
        validateStartAndEndDays(startDate, endDate, groupBy);
        String storeId = baseQueryStatisticsRequestDTO.getStoreId();
        StoreEntity storeEntity = storeHelper.fetchStoreEntity(storeId);
        String storeTimeZone = storeEntity.getTimeZone();
        return new StatisticsQueryContext(
                startDate,
                endDate,
                CalendarUtil.convertToUtc(startDate, storeTimeZone),
                CalendarUtil.convertToUtc(endDate, storeTimeZone),
                groupBy,
                storeId,
                storeTimeZone
        );
    }

    private List<BaseQueryStatisticsResponseDTO> addZeroCountForEmptyTimeSlots(List<BaseQueryStatisticsResponseDTO> dbResult,
                                                                               LocalDateTime start, LocalDateTime end,
                                                                               String groupBy) {
        List<BaseQueryStatisticsResponseDTO> results = new ArrayList<>();
        switch (groupBy) {
            case "YEAR":
                Map<Integer, Long> yearCounts = dbResult.stream()
                        .collect(Collectors.toMap(BaseQueryStatisticsResponseDTO::getYear, BaseQueryStatisticsResponseDTO::getTotal));
                for (int year = start.getYear(); year <= end.getYear(); year++) {
                    results.add(new BaseQueryStatisticsResponseDTO(year, yearCounts.getOrDefault(year, 0L)));
                }
                break;
            case "MONTH":
                Map<String, Long> monthCounts = dbResult.stream()
                        .collect(Collectors.toMap(dto -> dto.getYear() + "-" + dto.getMonth(),
                                BaseQueryStatisticsResponseDTO::getTotal));
                for (int year = start.getYear(); year <= end.getYear(); year++) {
                    int startMonth = (year == start.getYear()) ? start.getMonthValue() : 1;
                    int endMonth = (year == end.getYear()) ? end.getMonthValue() : 12;
                    for (int month = startMonth; month <= endMonth; month++) {
                        String key = year + "-" + month;
                        results.add(new BaseQueryStatisticsResponseDTO(year, month, monthCounts.getOrDefault(key, 0L)));
                    }
                }
                break;
            case "DAY":
                Map<String, Long> dayCounts = dbResult.stream()
                        .collect(Collectors.toMap(dto -> dto.getYear() + "-" + dto.getMonth() + "-" + dto.getDay(),
                                BaseQueryStatisticsResponseDTO::getTotal));
                LocalDateTime current = start;
                while (!current.isAfter(end)) {
                    String key = current.getYear() + "-" + current.getMonthValue() + "-" + current.getDayOfMonth();
                    results.add(new BaseQueryStatisticsResponseDTO(current.getYear(),
                            current.getMonthValue(),
                            current.getDayOfMonth(),
                            dayCounts.getOrDefault(key, 0L)));
                    current = current.plusDays(1);
                }
                break;
        }
        return results;
    }

    private List<OrderQueryIncomeResponseDTO> addZeroIncomeForEmptyTimeSlots(List<OrderQueryIncomeResponseDTO> dbResult,
                                                                              LocalDateTime start, LocalDateTime end,
                                                                              String groupBy) {
        List<OrderQueryIncomeResponseDTO> results = new ArrayList<>();
        switch (groupBy) {
            case "YEAR":
                Map<Integer, BigDecimal> yearIncome = dbResult.stream()
                        .collect(Collectors.toMap(OrderQueryIncomeResponseDTO::getYear,
                                OrderQueryIncomeResponseDTO::getTotal));
                for (int year = start.getYear(); year <= end.getYear(); year++) {
                    results.add(new OrderQueryIncomeResponseDTO(year, yearIncome.getOrDefault(year,
                            new BigDecimal(0))));
                }
                break;
            case "MONTH":
                Map<String, BigDecimal> monthIncome = dbResult.stream()
                        .collect(Collectors.toMap(dto -> dto.getYear() + "-" + dto.getMonth(),
                                OrderQueryIncomeResponseDTO::getTotal));
                for (int year = start.getYear(); year <= end.getYear(); year++) {
                    int startMonth = (year == start.getYear()) ? start.getMonthValue() : 1;
                    int endMonth = (year == end.getYear()) ? end.getMonthValue() : 12;
                    for (int month = startMonth; month <= endMonth; month++) {
                        String key = year + "-" + month;
                        results.add(new OrderQueryIncomeResponseDTO(year, month, monthIncome.getOrDefault(key,
                                new BigDecimal(0))));
                    }
                }
                break;
            case "DAY":
                Map<String, BigDecimal> dayIncome = dbResult.stream()
                        .collect(Collectors.toMap(dto -> dto.getYear() + "-" + dto.getMonth() + "-" + dto.getDay(),
                                OrderQueryIncomeResponseDTO::getTotal));
                LocalDateTime current = start;
                while (!current.isAfter(end)) {
                    String key = current.getYear() + "-" + current.getMonthValue() + "-" + current.getDayOfMonth();
                    results.add(new OrderQueryIncomeResponseDTO(current.getYear(),
                            current.getMonthValue(),
                            current.getDayOfMonth(),
                            dayIncome.getOrDefault(key, new BigDecimal(0))));
                    current = current.plusDays(1);
                }
                break;
        }
        return results;
    }

    private void validateStartAndEndDays(LocalDateTime start, LocalDateTime end, String groupBy) {
        if (start.isAfter(end)) {
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage());
        }
        long diffDays = ChronoUnit.DAYS.between(start.toLocalDate(), end.toLocalDate());
        switch (groupBy) {
            case "DAY":
                if (diffDays > 31) {
                    throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                            ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() +
                            "DAY grouping supports a maximum range of 31 days.");
                }
                break;
            case "MONTH":
                if (diffDays <= 31 || diffDays > 365) {
                    throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                            ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() +
                            "MONTH grouping supports ranges between 32 and 365 days.");
                }
                break;
            case "YEAR":
                if (diffDays <= 365) {
                    throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                            ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() +
                            "YEAR grouping supports ranges greater than 365 days.");
                }
                break;
            default:
                throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                        ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() + "Invalid groupBy value.");
        }
    }

}
