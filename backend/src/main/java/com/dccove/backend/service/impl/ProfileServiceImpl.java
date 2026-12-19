package com.dccove.backend.service.impl;

import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.dto.request.BaseRequestDTO;
import com.dccove.backend.dto.request.ProfileModifyRequestDTO;
import com.dccove.backend.dto.response.OperatorQueryResponseDTO;
import com.dccove.backend.entity.OperatorEntity;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.helper.OperatorHelper;
import com.dccove.backend.mapper.OperatorMapper;
import com.dccove.backend.repository.OperatorRepository;
import com.dccove.backend.service.ProfileService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileServiceImpl implements ProfileService {

    private final OperatorRepository operatorRepository;
    private final OperatorHelper operatorHelper;
    private final OperatorMapper operatorMapper;

    public ProfileServiceImpl(OperatorRepository operatorRepository,
                              OperatorHelper operatorHelper,
                              OperatorMapper operatorMapper) {
        this.operatorRepository = operatorRepository;
        this.operatorHelper = operatorHelper;
        this.operatorMapper = operatorMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean modifyProfile(ProfileModifyRequestDTO profileModifyRequestDTO) {
        OperatorEntity targetOperatorEntity = operatorHelper.fetchOperatorEntity(
                profileModifyRequestDTO.getOperatorId(), profileModifyRequestDTO.getStoreId());
        if (profileModifyRequestDTO.getEmail() != null &&
                !profileModifyRequestDTO.getEmail().equalsIgnoreCase(targetOperatorEntity.getEmail())) {
            operatorHelper.checkOperatorEmailExists(profileModifyRequestDTO.getEmail());
        }
        operatorMapper.updateEntityFromDto(profileModifyRequestDTO, targetOperatorEntity);
        operatorRepository.saveAndFlush(targetOperatorEntity);
        return Boolean.TRUE;
    }

    @Override
    @Transactional(readOnly = true)
    public OperatorQueryResponseDTO queryProfile(BaseRequestDTO baseRequestDTO) {
        OperatorEntity operatorEntity = operatorRepository.findByIdAndStoreId(baseRequestDTO.getOperatorId(),
                baseRequestDTO.getStoreId()).orElseThrow(() ->
                new ApiException(ExceptionErrorCode.OPERATOR_NOT_FOUND.getCode(),
                        ExceptionErrorCode.OPERATOR_NOT_FOUND.getMessage()));
        return operatorMapper.toDto(operatorEntity);
    }

}
