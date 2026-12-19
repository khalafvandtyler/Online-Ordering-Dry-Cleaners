import apiClient from './apiClient';
import apiRequestUtil from '@/utils/apiRequestUtil';

const queryOrSearchOperators = async (payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/operator/query-all-or-search/v1', payload);
        return response.data;
    } catch (error) {
        return [];
    }
};

const addOperator = async (payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/operator/add/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const editOperator = async (payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/operator/modify/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const deleteOperator = async (payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/operator/remove/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const setOperatorPassword = async (payload) => {
    try {
        const response = await apiClient.post('/api/operator/set-password/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

export default { queryOrSearchOperators, addOperator, editOperator, deleteOperator, setOperatorPassword};