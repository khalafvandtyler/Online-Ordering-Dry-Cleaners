import apiClient from './apiClient';
import apiRequestUtil from '@/utils/apiRequestUtil';

const queryOrSearchDiscounts = async (payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/discount/query-all-or-search/v1', payload);
        return response.data;
    } catch (error) {
        return [];
    }
};

const getOnlineDiscountByCodeAndStore = async (payload) => {
    try {
        const response = await apiClient.post('/api/discount/query-online-discount-info-by-code/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const addDiscount = async (payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/discount/add/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const editDiscount = async (payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/discount/modify/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const deleteDiscount = async (payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/discount/remove/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

export default { queryOrSearchDiscounts, getOnlineDiscountByCodeAndStore, addDiscount, editDiscount, deleteDiscount };