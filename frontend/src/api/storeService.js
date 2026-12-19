import apiClient from './apiClient';
import apiRequestUtil from '@/utils/apiRequestUtil';

const getStoreByDccoveStoreName = async (dccoveStoreName) => {
  try {
    const response = await apiClient.get('/api/store/query-info-by-dccove-store-name/v1', { params: { dccoveStoreName }});
    return response.data;
  } catch (error) {
    console.error('Error fetching store by dccove store name:', error);
    return {};
  }
};

const queryStoreById = async (payload) => {
  try {
    payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
    const response = await apiClient.post('/api/store/query-info/v1', payload);
    return response.data;
  } catch (error) {
    return {};
  }
};

const editStore = async (payload) => {
  try {
    payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
    const response = await apiClient.post('/api/store/modify/v1', payload);
    return response.data;
  } catch (error) {
    return {};
  }
};

const queryBusinessHoursInUpcomingDays = async (payload) => {
  try {
    const response = await apiClient.post('/api/store/query-business-hours-in-upcoming-days/v1', payload);
    return response.data;
  } catch (error) {
    return {};
  }
};

export default { getStoreByDccoveStoreName, queryStoreById, editStore, queryBusinessHoursInUpcomingDays };