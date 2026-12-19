package com.dccove.backend.controller;

import com.dccove.backend.dto.request.BaseRequestDTO;
import com.dccove.backend.dto.request.BaseQueryStatisticsRequestDTO;
import com.dccove.backend.dto.response.*;
import com.dccove.backend.handler.ApiResponse;
import com.dccove.backend.service.AnalyticService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class AnalyticController {

    private final AnalyticService analyticService;

    public AnalyticController(AnalyticService analyticService) {
        this.analyticService = analyticService;
    }

    @PostMapping("/api/analytic/query-store-statistics/v1")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ApiResponse<StoreQueryStatisticsResponseDTO> queryStoreStatistics(
            @Valid @RequestBody BaseRequestDTO baseRequestDTO) throws Exception {
        return ApiResponse.ok(analyticService.queryStoreStatistics(baseRequestDTO));
    }

    @PostMapping("/api/analytic/query-order-statistics/v1")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ApiResponse<List<BaseQueryStatisticsResponseDTO>> queryOrdersStatistics(
            @Valid @RequestBody BaseQueryStatisticsRequestDTO baseQueryStatisticsRequestDTO) throws Exception {
        return ApiResponse.ok(analyticService.queryOrdersStatistics(baseQueryStatisticsRequestDTO));
    }

    @PostMapping("/api/analytic/query-order-income/v1")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ApiResponse<List<OrderQueryIncomeResponseDTO>> queryOrdersIncome(
            @Valid @RequestBody BaseQueryStatisticsRequestDTO baseQueryStatisticsRequestDTO) throws Exception {
        return ApiResponse.ok(analyticService.queryOrdersIncome(baseQueryStatisticsRequestDTO));
    }

    @PostMapping("/api/analytic/query-customer-order-count/v1")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ApiResponse<CustomerOrderCountQueryResponseDTO> queryCustomerOrderCount(
            @Valid @RequestBody BaseRequestDTO baseRequestDTO) throws Exception {
        return ApiResponse.ok(analyticService.queryCustomerOrderCount(baseRequestDTO));
    }

    @PostMapping("/api/analytic/query-review-statistics/v1")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ApiResponse<ReviewStatisticsQueryResponseDTO> queryReviewStatistics(
            @Valid @RequestBody BaseRequestDTO baseRequestDTO) throws Exception {
        return ApiResponse.ok(analyticService.queryReviewStatistics(baseRequestDTO));
    }

    @PostMapping("/api/analytic/query-average-order-completion-time-statistics/v1")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ApiResponse<List<BaseQueryStatisticsResponseDTO>> queryAverageOrderCompletionTimeStatistics(
            @Valid @RequestBody BaseQueryStatisticsRequestDTO baseQueryStatisticsRequestDTO) throws Exception {
        return ApiResponse.ok(analyticService.queryAverageOrderCompletionTime(baseQueryStatisticsRequestDTO));
    }

    @PostMapping("/api/analytic/query-website-visit-statistics/v1")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ApiResponse<List<BaseQueryStatisticsResponseDTO>> queryWebsiteVisitStatistics(
            @Valid @RequestBody BaseQueryStatisticsRequestDTO baseQueryStatisticsRequestDTO) throws Exception {
        return ApiResponse.ok(analyticService.queryWebsiteVisitStatistics(baseQueryStatisticsRequestDTO));
    }

    @PostMapping("/api/analytic/query-dashboard/v1")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'STAFF')")
    public ApiResponse<DashboardSummaryResponseDTO> queryDashboard(@Valid @RequestBody BaseRequestDTO baseRequestDTO)
            throws Exception {
        return ApiResponse.ok(analyticService.queryDashboard(baseRequestDTO));
    }

}
