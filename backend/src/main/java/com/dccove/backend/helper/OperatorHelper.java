package com.dccove.backend.helper;

import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.entity.OperatorEntity;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.repository.OperatorRepository;
import org.springframework.stereotype.Component;

@Component
public class OperatorHelper {

    private final OperatorRepository operatorRepository;

    public OperatorHelper(OperatorRepository operatorRepository) {
        this.operatorRepository = operatorRepository;
    }

    public OperatorEntity fetchOperatorEntity(String operatorId, String storeId) {
        return operatorRepository.findByIdAndStoreId(operatorId, storeId)
                .orElseThrow(() -> new ApiException(ExceptionErrorCode.OPERATOR_NOT_FOUND.getCode(),
                        ExceptionErrorCode.OPERATOR_NOT_FOUND.getMessage()));
    }

    public void checkOperatorEmailExists(String email) {
        if (operatorRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(ExceptionErrorCode.OPERATOR_ALREADY_EXISTS.getCode(),
                    ExceptionErrorCode.OPERATOR_ALREADY_EXISTS.getMessage());
        }
    }
}
