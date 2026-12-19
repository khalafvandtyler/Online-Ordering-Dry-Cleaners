import apiClient from './apiClient';
import apiRequestUtil from '@/utils/apiRequestUtil';

const storeRegistrationFirstStep = async (payload) => {
    try {
        const response = await apiClient.post('/api/store/registration-first-step/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const storeRegistrationSecondStep = async (payload) => {
    try {
        const response = await apiClient.post('/api/store/registration-second-step/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const storeRegistrationThirdStep = async (payload) => {
    try {
        const response = await apiClient.post('/api/store/registration-third-step/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const storeRegistrationFourthStep = async (payload) => {
    try {
        const response = await apiClient.post('/api/store/registration-fourth-step/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const login = async (payload) => {
    try {
        const response = await apiClient.post('/api/operator/login/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const logout = async (payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/operator/logout/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const sendForgottenPasswordLink = async (payload) => {
    try {
        const response = await apiClient.post('/api/operator/send-forgotten-password-link/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const modifyForgottenPassword = async (payload) => {
    try {
        const response = await apiClient.post('/api/operator/modify-forgotten-password/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

const modifyPassword = async (payload) => {
    try {
        payload = apiRequestUtil.addAuthorizationAttributesToPayload(payload);
        const response = await apiClient.post('/api/operator/modify-password/v1', payload);
        return response.data;
    } catch (error) {
        return {};
    }
};

export default { storeRegistrationFirstStep, storeRegistrationSecondStep, storeRegistrationThirdStep, storeRegistrationFourthStep, 
    login, logout, sendForgottenPasswordLink, modifyForgottenPassword, modifyPassword
};

