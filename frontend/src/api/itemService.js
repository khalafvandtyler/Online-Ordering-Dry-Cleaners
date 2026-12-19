import apiClient from './apiClient';
import apiRequestUtil from '@/utils/apiRequestUtil';

const queryOrSearchItems = async (payload) => {
  try {
    payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
    const response = await apiClient.post('/api/item/query-all-or-search/v1', payload);
    return response.data;
  } catch (error) {
    return [];
  }
};

const addItem = async (payload) => {
  try {
    payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
    const response = await apiClient.post('/api/item/add/v1', payload);
    return response.data;
  } catch (error) {
    return {};
  }
};

const editItem = async (payload) => {
  try {
    payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
    const response = await apiClient.post('/api/item/modify/v1', payload);
    return response.data;
  } catch (error) {
    return {};
  }
};

const deleteItem = async (payload) => {
  try {
    payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
    const response = await apiClient.post('/api/item/remove/v1', payload);
    return response.data;
  } catch (error) {
    return {};
  }
};

export default { queryOrSearchItems, addItem, editItem, deleteItem };
