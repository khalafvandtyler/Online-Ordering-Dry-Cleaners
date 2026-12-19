import apiClient from './apiClient';
import apiRequestUtil from '@/utils/apiRequestUtil';

const queryOrSearchPayouts = async (payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/payout/query-all-or-search/v1', payload);
        return response.data;
    } catch (error) {
        return [];
    }
}

export default { queryOrSearchPayouts };