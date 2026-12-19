import apiClient from './apiClient';
import apiRequestUtil from '@/utils/apiRequestUtil';

const createOnlineOrder = async (payload) => {
    try {
        const response = await apiClient.post('/api/order/add-online/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const markOrderAsCompleted = async (payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/order/modify-mark-as-completed/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
}

const queryOrderStatus = async(payload) => {
    try {
        const response = await apiClient.post('/api/order/query-status/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
}

const queryOrderByIdAndByDccoveStoreName = async(payload) => {
    try {
        const response = await apiClient.post('/api/order/query-info-by-id-and-by-dccove-store-name/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
}

const queryOrSearchOrders = async(payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/order/query-all-or-search/v1', payload);
        return response.data;
    } catch (error) {
        return [];
    }
}

const scheduleDelivery = async(payload) => {
    try {
        const response = await apiClient.post('/api/order/add-schedule-delivery/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
}

const addNote = async(payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/order/add-note/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
}

const cancelOrder = async(payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/order/cancel/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
}

export default {createOnlineOrder, queryOrderStatus, queryOrSearchOrders, markOrderAsCompleted,
     queryOrderByIdAndByDccoveStoreName, scheduleDelivery, addNote, cancelOrder};