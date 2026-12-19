function addAuthorizationAttributesToPayload(requestData = {}) {
    return {
        ...requestData,
        operatorId: localStorage.getItem('dccove_app_operatorId'),
        storeId: localStorage.getItem('dccove_app_storeId')
    };
}

export default {addAuthorizationAttributesToPayload};