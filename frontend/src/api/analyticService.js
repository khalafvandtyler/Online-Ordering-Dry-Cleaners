import apiClient from './apiClient';
import apiRequestUtil from '@/utils/apiRequestUtil';

const queryStoreStatistics = async(payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/analytic/query-store-statistics/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
}

const queryOrdersStatistics = async(payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/analytic/query-order-statistics/v1', payload);
        return response.data;
    } catch (error) {
        return [];
    }
}

const queryIncomeStatistics = async(payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/analytic/query-order-income/v1', payload);
        return response.data;
    } catch (error) {
        return [];
    }
}

const queryCustomerOrderCount = async(payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/analytic/query-customer-order-count/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
}

const queryReviewStatistics = async(payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/analytic/query-review-statistics/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
}

const queryAverageOrderCompletionTimeStatistics = async(payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/analytic/query-average-order-completion-time-statistics/v1', payload);
        return response.data;
    } catch (error) {
        return [];
    }
}

const queryWebsiteVisitStatistics = async(payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/analytic/query-website-visit-statistics/v1', payload);
        return response.data;
    } catch (error) {
        return [];
    }
}

const queryDashboard = async(payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/analytic/query-dashboard/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
}

export default {queryStoreStatistics, queryOrdersStatistics, queryIncomeStatistics, queryCustomerOrderCount,
     queryReviewStatistics, queryAverageOrderCompletionTimeStatistics, queryWebsiteVisitStatistics, queryDashboard};