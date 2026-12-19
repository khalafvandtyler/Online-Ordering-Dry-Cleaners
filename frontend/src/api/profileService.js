import apiClient from './apiClient';
import apiRequestUtil from '@/utils/apiRequestUtil';

const editProfile = async (payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/profile/modify/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const queryProfileById = async (payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/profile/query-info-by-id/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

export default { editProfile, queryProfileById };