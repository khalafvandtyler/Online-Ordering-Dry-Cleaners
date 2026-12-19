import apiClient from './apiClient';
import apiRequestUtil from '@/utils/apiRequestUtil';

const queryStripeConnectedAccountLink = async (payload) => {
  try {
    payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
    const response = await apiClient.post('/api/stripe/query-stripe-connected-account-link/v1', payload);
    return response.data;
  } catch (error) {
    return {};
  }
}

export default { queryStripeConnectedAccountLink };