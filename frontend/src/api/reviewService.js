import apiClient from './apiClient';
import apiRequestUtil from '@/utils/apiRequestUtil';

const queryReview = async (payload) => {
    try {
        const response = await apiClient.post('/api/review/query/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const addReview = async (payload) => {
    try {
        const response = await apiClient.post('/api/review/add/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const modifyReview = async (payload) => {
    try {
        const response = await apiClient.post('/api/review/modify/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const queryOrSearchReviews = async (payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/review/query-all-or-search/v1', payload);
        return response.data;
    } catch (error) {
        return [];
    }
}

export default { queryReview, addReview, modifyReview, queryOrSearchReviews };
