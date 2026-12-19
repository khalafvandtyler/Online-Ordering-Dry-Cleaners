import axios from 'axios';
import { setServerDown } from '@/utils/serverStatus';
import localStorageUtil from '@/utils/localStorageUtil';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_API_URL
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('dccove_app_token');
    // Add Authorization header
    if (token && token !== 'undefined' && token !== 'null') {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => {
    setServerDown(false);
    return response;
  },
  (error) => {
    // Network / server unreachable
    const isNetworkError = (!error.response && error.request) || error.code === 'ERR_NETWORK';
    if (isNetworkError) {
      setServerDown(true);
      return Promise.reject(error);
    }
    // Auth errors
    if (error?.response?.status === 401 || error?.response?.status === 403) {
      window.location.href = '/login?lang=' + (localStorage.getItem("dccove_app_operatorLocale") || 'en-US');
      localStorageUtil.clearAppLocalStorage();
    }
    // Other HTTP errors
    return Promise.reject(error);
  }
);


export default apiClient;
