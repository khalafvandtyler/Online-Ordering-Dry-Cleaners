package com.dccove.backend.service.impl;

import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.constant.LocaleEnum;
import com.dccove.backend.constant.RoleTypeEnum;
import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.OperatorQueryResponseDTO;
import com.dccove.backend.entity.OperatorEntity;
import com.dccove.backend.entity.OperatorSetPasswordSessionEntity;
import com.dccove.backend.entity.StoreEntity;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.helper.MessageHelper;
import com.dccove.backend.helper.OperatorHelper;
import com.dccove.backend.helper.StoreHelper;
import com.dccove.backend.mapper.OperatorMapper;
import com.dccove.backend.repository.OperatorRepository;
import com.dccove.backend.repository.OperatorSetPasswordSessionRepository;
import com.dccove.backend.service.OperatorService;
import com.dccove.backend.util.PasswordValidatorUtil;
import jakarta.persistence.criteria.Predicate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.thymeleaf.context.Context;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import static com.dccove.backend.constant.AppConstants.UPDATED_TIME_DATABASE_ATTRIBUTE;
import static com.dccove.backend.constant.PlatformMessageTemplateEnum.*;

@Service
public class OperatorServiceImpl implements OperatorService {

    @Value("${dccove.application.url:https://www.dccove.com}")
    private String dccoveApplicationUrl;

    private final OperatorRepository operatorRepository;
    private final OperatorMapper operatorMapper;
    private final StoreHelper storeHelper;
    private final OperatorSetPasswordSessionRepository operatorSetPasswordSessionRepository;
    private final PasswordEncoder passwordEncoder;
    private final MessageHelper messageHelper;
    private final OperatorHelper operatorHelper;

    public OperatorServiceImpl(OperatorRepository operatorRepository,
                               OperatorMapper operatorMapper,
                               StoreHelper storeHelper,
                               OperatorSetPasswordSessionRepository operatorSetPasswordSessionRepository,
                               PasswordEncoder passwordEncoder,
                               MessageHelper messageHelper,
                               OperatorHelper operatorHelper) {
        this.operatorRepository = operatorRepository;
        this.operatorMapper = operatorMapper;
        this.storeHelper = storeHelper;
        this.operatorSetPasswordSessionRepository = operatorSetPasswordSessionRepository;
        this.passwordEncoder = passwordEncoder;
        this.messageHelper = messageHelper;
        this.operatorHelper = operatorHelper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public String addOperator(OperatorAddRequestDTO operatorAddRequestDTO) {
        operatorHelper.checkOperatorEmailExists(operatorAddRequestDTO.getEmail());
        String storeId = operatorAddRequestDTO.getStoreId();
        if (operatorRepository.existsByFirstNameIgnoreCaseAndLastNameIgnoreCaseAndStoreId(
                operatorAddRequestDTO.getFirstName(), operatorAddRequestDTO.getLastName(), storeId)) {
            throw new ApiException(ExceptionErrorCode.OPERATOR_WITH_SAME_NAME_ALREADY_EXISTS.getCode(),
                    ExceptionErrorCode.OPERATOR_WITH_SAME_NAME_ALREADY_EXISTS.getMessage());
        }
        StoreEntity storeEntity = storeHelper.fetchStoreEntity(storeId);
        OperatorEntity operatorEntity = operatorMapper.toEntity(operatorAddRequestDTO);
        operatorEntity.setLocale(storeEntity.getLocale());
        operatorEntity.setStore(storeEntity);
        OperatorEntity savedOperatorEntity = operatorRepository.saveAndFlush(operatorEntity);
        OperatorSetPasswordSessionEntity operatorSetPasswordSessionEntity = new OperatorSetPasswordSessionEntity();
        operatorSetPasswordSessionEntity.setExpiry(LocalDateTime.now(ZoneOffset.UTC).plusDays(2));
        operatorSetPasswordSessionEntity.setOperator(savedOperatorEntity);
        operatorSetPasswordSessionEntity.setIsUsed(Boolean.FALSE);
        OperatorSetPasswordSessionEntity savedOperatorSetPasswordSessionEntity =
                operatorSetPasswordSessionRepository.saveAndFlush(operatorSetPasswordSessionEntity);
        sendAddOperatorInvitationEmail(savedOperatorEntity, savedOperatorSetPasswordSessionEntity);
        return savedOperatorEntity.getId();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public OperatorQueryResponseDTO modifyOperator(OperatorModifyRequestDTO operatorModifyRequestDTO) {
        String targetOperatorId = operatorModifyRequestDTO.getId();
        String storeId = operatorModifyRequestDTO.getStoreId();
        checkIfSelfEditOrRemoval(targetOperatorId, operatorModifyRequestDTO.getOperatorId());
        OperatorEntity targetOperatorEntity = operatorHelper.fetchOperatorEntity(targetOperatorId, storeId);
        String currentEmail = targetOperatorEntity.getEmail();
        String newEmail = operatorModifyRequestDTO.getEmail();
        boolean emailChanged = newEmail != null && !newEmail.equalsIgnoreCase(currentEmail);
        if (emailChanged) {
            operatorHelper.checkOperatorEmailExists(newEmail);
        }
        boolean roleChanged = operatorModifyRequestDTO.getRole() != null &&
                !operatorModifyRequestDTO.getRole().equals(targetOperatorEntity.getRole());
        if (RoleTypeEnum.ADMIN.name().equals(targetOperatorEntity.getRole()) && roleChanged) {
            checkIfThereIsAtLeastOneAdmin(targetOperatorId, storeId);
        }
        operatorMapper.updateEntityFromDto(operatorModifyRequestDTO, targetOperatorEntity);
        if ((roleChanged || emailChanged) && targetOperatorEntity.getSessions() != null) {
            // Logout target operator from all devices
            targetOperatorEntity.getSessions().clear();
        }
        OperatorEntity savedOperatorEntity = operatorRepository.saveAndFlush(targetOperatorEntity);
        if (roleChanged) {
            sendOperatorRoleUpdatedConfirmation(savedOperatorEntity);
        }
        if (emailChanged) {
            sendOperatorEmailUpdatedConfirmation(savedOperatorEntity, currentEmail);
            // Send the password set invitation email again if the operator has not set up their account yet
            if (savedOperatorEntity.getPassword() == null || savedOperatorEntity.getPassword().isBlank()) {
                OperatorSetPasswordSessionEntity operatorSetPasswordSessionEntity =
                        operatorSetPasswordSessionRepository.findByOperatorId(targetOperatorId)
                        .orElseThrow(() -> new ApiException(ExceptionErrorCode.ENTITY_NOT_FOUND.getCode(),
                                ExceptionErrorCode.ENTITY_NOT_FOUND.getMessage()
                        ));
                sendAddOperatorInvitationEmail(savedOperatorEntity, operatorSetPasswordSessionEntity);
            }
        }
        return operatorMapper.toDto(savedOperatorEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OperatorQueryResponseDTO> queryOrSearchOperators(OperatorQueryRequestDTO operatorQueryRequestDTO) {
        List<OperatorEntity> operatorEntities;
        boolean isSearchingOrFiltering = (operatorQueryRequestDTO.getSearchTerm() != null &&
                !operatorQueryRequestDTO.getSearchTerm().isBlank()) ||
                (operatorQueryRequestDTO.getRole() != null && !operatorQueryRequestDTO.getRole().isBlank());
        if (isSearchingOrFiltering) {
            operatorEntities = operatorRepository.findAll(searchOrFilterOperatorsByStoreId(operatorQueryRequestDTO),
                    Sort.by(Sort.Direction.DESC, UPDATED_TIME_DATABASE_ATTRIBUTE));
        } else {
            operatorEntities = operatorRepository.findAllByStoreId(operatorQueryRequestDTO.getStoreId(),
                    Sort.by(Sort.Direction.DESC, UPDATED_TIME_DATABASE_ATTRIBUTE));
        }
        return operatorMapper.toDtoList(operatorEntities);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean removeOperator(BaseOperatorRequestDTO baseOperatorRequestDTO) {
        String storeId = baseOperatorRequestDTO.getStoreId();
        String targetOperatorId = baseOperatorRequestDTO.getId();
        OperatorEntity targetOperatorEntity = operatorHelper.fetchOperatorEntity(targetOperatorId, storeId);
        checkIfSelfEditOrRemoval(targetOperatorId, baseOperatorRequestDTO.getOperatorId());
        checkIfThereIsAtLeastOneAdmin(targetOperatorId, storeId);
        operatorRepository.deleteById(targetOperatorId);
        sendOperatorDeletionConfirmationEmail(targetOperatorEntity);
        return Boolean.TRUE;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean setOperatorPassword(OperatorSetPasswordModifyRequestDTO operatorSetPasswordModifyRequestDTO) {
        OperatorSetPasswordSessionEntity operatorSetPasswordSessionEntity = operatorSetPasswordSessionRepository
                .findById(operatorSetPasswordModifyRequestDTO.getSetPasswordToken())
                .orElseThrow(() -> new ApiException(
                        ExceptionErrorCode.ENTITY_NOT_FOUND.getCode(),
                        ExceptionErrorCode.ENTITY_NOT_FOUND.getMessage()
                ));
        String password = operatorSetPasswordModifyRequestDTO.getPassword();
        if (!PasswordValidatorUtil.isValid(password)) {
            throw new ApiException(ExceptionErrorCode.INVALID_PASSWORD.getCode(),
                    ExceptionErrorCode.INVALID_PASSWORD.getMessage());
        }
        if (operatorSetPasswordSessionEntity.getExpiry().isBefore(LocalDateTime.now(ZoneOffset.UTC))) {
            throw new ApiException(ExceptionErrorCode.OPERATOR_SET_PASSWORD_LINK_EXPIRED.getCode(),
                    ExceptionErrorCode.OPERATOR_SET_PASSWORD_LINK_EXPIRED.getMessage());
        }
        if (Boolean.TRUE.equals(operatorSetPasswordSessionEntity.getIsUsed())) {
            throw new ApiException(ExceptionErrorCode.OPERATOR_SET_PASSWORD_LINK_ALREADY_USED.getCode(),
                    ExceptionErrorCode.OPERATOR_SET_PASSWORD_LINK_ALREADY_USED.getMessage());
        }
        operatorSetPasswordSessionEntity.getOperator().setPassword(passwordEncoder.encode(password));
        operatorSetPasswordSessionEntity.setIsUsed(Boolean.TRUE);
        operatorSetPasswordSessionRepository.saveAndFlush(operatorSetPasswordSessionEntity);
        sendOperatorSuccessfullySetPasswordConfirmationEmail(operatorSetPasswordSessionEntity.getOperator());
        return Boolean.TRUE;
    }

    private void checkIfSelfEditOrRemoval(String targetOperatorId, String sessionOperatorId) {
        if (targetOperatorId.equals(sessionOperatorId)) {
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage());
        }
    }

    private void checkIfThereIsAtLeastOneAdmin(String targetOperatorId, String storeId) {
        if (!operatorRepository.existsByRoleAndStoreIdAndIdNot(RoleTypeEnum.ADMIN.name(), storeId, targetOperatorId)) {
            throw new ApiException(ExceptionErrorCode.AT_LEAST_ONE_ADMIN_OPERATOR_REQUIRED.getCode(),
                    ExceptionErrorCode.AT_LEAST_ONE_ADMIN_OPERATOR_REQUIRED.getMessage());
        }
    }

    private void sendAddOperatorInvitationEmail(OperatorEntity operatorEntity,
                                                OperatorSetPasswordSessionEntity operatorSetPasswordSessionEntity) {
        Context context = new Context();
        context.setVariable("firstName", operatorEntity.getFirstName());
        context.setVariable("storeName", operatorEntity.getStore().getName());
        String operatorLocale = operatorEntity.getLocale();
        context.setVariable("inviteLink", dccoveApplicationUrl + "/operator-set-password/"
                + operatorSetPasswordSessionEntity.getId()+"?lang=" + operatorLocale);
        messageHelper.processAndSendEmail(ADD_OPERATOR_INVITATION.name(), operatorLocale,
                context, operatorEntity.getEmail(), null);
    }

    private void sendOperatorSuccessfullySetPasswordConfirmationEmail(OperatorEntity operatorEntity) {
        Context context = new Context();
        context.setVariable("firstName", operatorEntity.getFirstName());
        String operatorLocale = operatorEntity.getLocale();
        context.setVariable("loginUrl", dccoveApplicationUrl + "/login" + "?lang=" + operatorLocale);
        messageHelper.processAndSendEmail(OPERATOR_SUCCESSFULLY_SET_PASSWORD_CONFIRMATION.name(), operatorLocale,
                context, operatorEntity.getEmail(), null);
    }

    private void sendOperatorEmailUpdatedConfirmation(OperatorEntity operatorEntity, String oldEmail) {
        Context context = new Context();
        context.setVariable("firstName", operatorEntity.getFirstName());
        context.setVariable("oldEmail", oldEmail);
        context.setVariable("newEmail", operatorEntity.getEmail());
        String operatorLocale = operatorEntity.getLocale();
        messageHelper.processAndSendEmail(OPERATOR_EMAIL_UPDATED_CONFIRMATION.name(), operatorLocale,
                context, operatorEntity.getEmail(), null);
        messageHelper.processAndSendEmail(OPERATOR_EMAIL_UPDATED_CONFIRMATION.name(), operatorLocale,
                context, oldEmail, null);
    }

    private void sendOperatorRoleUpdatedConfirmation(OperatorEntity operatorEntity) {
        Context context = new Context();
        context.setVariable("firstName", operatorEntity.getFirstName());
        messageHelper.processAndSendEmail(OPERATOR_ROLE_UPDATED_CONFIRMATION.name(), operatorEntity.getLocale(),
                context, operatorEntity.getEmail(), null);
    }

    private void sendOperatorDeletionConfirmationEmail(OperatorEntity operatorEntity) {
        Context context = new Context();
        context.setVariable("firstName", operatorEntity.getFirstName());
        messageHelper.processAndSendEmail(OPERATOR_DELETION_CONFIRMATION.name(), operatorEntity.getLocale(),
                context, operatorEntity.getEmail(), null);
    }

    private Specification<OperatorEntity> searchOrFilterOperatorsByStoreId(OperatorQueryRequestDTO operatorQueryRequestDTO) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            String searchTerm = operatorQueryRequestDTO.getSearchTerm();
            if (searchTerm != null && !searchTerm.isBlank()) {
                String lowerCaseSearchTerm = searchTerm.toLowerCase(Locale.ROOT);
                Predicate firstName = cb.like(cb.lower(root.get("firstName")), lowerCaseSearchTerm + "%");
                Predicate lastName = cb.like(cb.lower(root.get("lastName")), lowerCaseSearchTerm + "%");
                Predicate fullName = cb.like(cb.concat(cb.concat(cb.lower(root.get("firstName")), " "),
                        cb.lower(root.get("lastName"))), lowerCaseSearchTerm + "%");
                Predicate email = cb.like(cb.lower(root.get("email")), lowerCaseSearchTerm + "%");
                Predicate phone = cb.like(root.get("phone"), "%" + lowerCaseSearchTerm + "%");
                predicates.add(cb.or(firstName, lastName, fullName, email, phone));
            }
            if (operatorQueryRequestDTO.getRole() != null && !operatorQueryRequestDTO.getRole().isBlank()) {
                predicates.add(cb.equal(root.get("role"), operatorQueryRequestDTO.getRole()));
            }
            predicates.add(cb.equal(root.get("store").get("id"), operatorQueryRequestDTO.getStoreId()));
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
