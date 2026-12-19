import apiClient from './apiClient';

const queryOrSearchSupportedCountries = async (payload) => {
  try {
    const response = await apiClient.post('/api/util/query-or-search-supported-countries/v1', payload);
    return response.data;
  } catch (error) {
    return [];
  }
};

export default { queryOrSearchSupportedCountries };
