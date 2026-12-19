package com.dccove.backend.service;

import com.dccove.backend.dto.request.BaseRequestDTO;
import com.dccove.backend.dto.request.BaseQueryStatisticsRequestDTO;
import com.dccove.backend.dto.response.*;
import com.stripe.exception.StripeException;

import java.util.List;

public interface AnalyticService {

    StoreQueryStatisticsResponseDTO queryStoreStatistics(BaseRequestDTO baseRequestDTO);

    List<BaseQueryStatisticsResponseDTO> queryOrdersStatistics(BaseQueryStatisticsRequestDTO baseQueryStatisticsRequestDTO);

    List<OrderQueryIncomeResponseDTO> queryOrdersIncome(BaseQueryStatisticsRequestDTO baseQueryStatisticsRequestDTO);

    CustomerOrderCountQueryResponseDTO queryCustomerOrderCount(BaseRequestDTO baseRequestDTO);

    ReviewStatisticsQueryResponseDTO queryReviewStatistics(BaseRequestDTO baseRequestDTO);

    List<BaseQueryStatisticsResponseDTO> queryAverageOrderCompletionTime(BaseQueryStatisticsRequestDTO baseQueryStatisticsRequestDTO);

    List<BaseQueryStatisticsResponseDTO> queryWebsiteVisitStatistics(BaseQueryStatisticsRequestDTO baseQueryStatisticsRequestDTO);

    DashboardSummaryResponseDTO queryDashboard(BaseRequestDTO baseRequestDTO);
}
