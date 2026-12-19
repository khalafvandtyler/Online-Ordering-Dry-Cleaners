package com.dccove.backend.service.impl;

import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.constant.LocaleEnum;
import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.OperatorLoginResponseDTO;
import com.dccove.backend.dto.response.StoreRegistrationFirstStepResponseDTO;
import com.dccove.backend.entity.*;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.helper.MessageHelper;
import com.dccove.backend.helper.SupportedCountriesHelper;
import com.dccove.backend.mapper.AuthMapper;
import com.dccove.backend.repository.*;
import com.dccove.backend.service.AuthService;
import com.dccove.backend.service.StoreService;
import com.dccove.backend.util.PasswordValidatorUtil;
import com.dccove.backend.util.RandomLetterGeneratorUtil;
import com.stripe.exception.StripeException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.thymeleaf.context.Context;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;

import static com.dccove.backend.constant.AppConstants.DEFAULT_OPERATOR_SESSION_LENGTH_IN_DAYS;
import static com.dccove.backend.constant.AppConstants.VERIFICATION_CODE_MAX_ATTEMPTS;
import static com.dccove.backend.constant.PlatformMessageTemplateEnum.*;

@Service
public class AuthServiceImpl implements AuthService {

    @Value("${dccove.application.url:https://www.dccove.com}")
    private String dccoveApplicationUrl;

    private final StoreService storeService;
    private final PasswordEncoder passwordEncoder;
    private final SessionRepository sessionRepository;
    private final OperatorRepository operatorRepository;
    private final ForgotPasswordSessionRepository forgotPasswordSessionRepository;
    private final MessageHelper messageHelper;
    private final SupportedCountriesHelper supportedCountriesHelper;
    private final StoreRegistrationSessionRepository storeRegistrationSessionRepository;
    private final AuthMapper authMapper;

    AuthServiceImpl(StoreService storeService,
                    PasswordEncoder passwordEncoder,
                    SessionRepository sessionRepository,
                    OperatorRepository operatorRepository,
                    ForgotPasswordSessionRepository forgotPasswordSessionRepository,
                    MessageHelper messageHelper,
                    SupportedCountriesHelper supportedCountriesHelper,
                    StoreRegistrationSessionRepository storeRegistrationSessionRepository,
                    AuthMapper authMapper) {
        this.storeService = storeService;
        this.passwordEncoder = passwordEncoder;
        this.sessionRepository = sessionRepository;
        this.operatorRepository = operatorRepository;
        this.forgotPasswordSessionRepository = forgotPasswordSessionRepository;
        this.messageHelper = messageHelper;
        this.supportedCountriesHelper = supportedCountriesHelper;
        this.storeRegistrationSessionRepository = storeRegistrationSessionRepository;
        this.authMapper = authMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public StoreRegistrationFirstStepResponseDTO storeRegistrationFirstStep(StoreRegistrationFirstStepRequestDTO storeRegistrationFirstStepRequestDTO) {
        String verificationCode = RandomLetterGeneratorUtil.generateSecureSixDigitCode();
        StoreRegistrationSessionEntity storeRegistrationSessionEntity = new StoreRegistrationSessionEntity();
        storeRegistrationSessionEntity.setLocale(storeRegistrationFirstStepRequestDTO.getLocale());
        storeRegistrationSessionEntity.setStoreName(storeRegistrationFirstStepRequestDTO.getStoreName());
        storeRegistrationSessionEntity.setEmail(storeRegistrationFirstStepRequestDTO.getEmail());
        storeRegistrationSessionEntity.setVerificationCode(verificationCode);
        storeRegistrationSessionEntity.setAttemptCount(0L);
        storeRegistrationSessionEntity.setExpiry(LocalDateTime.now(ZoneOffset.UTC).plusMinutes(30));
        storeRegistrationSessionEntity.setIsVerificationPassed(Boolean.FALSE);
        AddressEntity addressEntity = new AddressEntity();
        addressEntity.setCountry(storeRegistrationFirstStepRequestDTO.getCountry());
        storeRegistrationSessionEntity.setAddress(addressEntity);
        StoreRegistrationSessionEntity savedStoreRegistrationSessionEntity =
                storeRegistrationSessionRepository.saveAndFlush(storeRegistrationSessionEntity);
        StoreRegistrationFirstStepResponseDTO storeRegistrationFirstStepResponseDTO = new StoreRegistrationFirstStepResponseDTO();
        storeRegistrationFirstStepResponseDTO.setRegistrationSessionId(savedStoreRegistrationSessionEntity.getId());
        sendVerificationCodeByEmail(verificationCode, storeRegistrationFirstStepRequestDTO.getEmail(),
                storeRegistrationFirstStepRequestDTO.getLocale());
        return storeRegistrationFirstStepResponseDTO;
    }

    @Override
    // No rollback needed here
    public Boolean storeRegistrationSecondStep(StoreRegistrationSecondStepRequestDTO storeRegistrationSecondStepRequestDTO) {
        StoreRegistrationSessionEntity storeRegistrationSessionEntity =
                fetchStoreRegistrationSessionEntity(storeRegistrationSecondStepRequestDTO.getRegistrationSessionId());
        ApiException apiException = validateStoreRegistrationVerificationSession(storeRegistrationSessionEntity,
                storeRegistrationSecondStepRequestDTO);
        if (apiException == null) {
            storeRegistrationSessionEntity.setIsVerificationPassed(Boolean.TRUE);
            storeRegistrationSessionRepository.saveAndFlush(storeRegistrationSessionEntity);
            return Boolean.TRUE;
        } else {
            if (storeRegistrationSessionEntity.getAttemptCount() <= VERIFICATION_CODE_MAX_ATTEMPTS) {
                storeRegistrationSessionEntity.setAttemptCount(storeRegistrationSessionEntity.getAttemptCount() + 1);
                storeRegistrationSessionRepository.save(storeRegistrationSessionEntity);
            }
            throw apiException;
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean storeRegistrationThirdStep(StoreRegistrationThirdStepRequestDTO storeRegistrationThirdStepRequestDTO) {
        StoreRegistrationSessionEntity storeRegistrationSessionEntity =
                fetchStoreRegistrationSessionEntity(storeRegistrationThirdStepRequestDTO.getRegistrationSessionId());
        validateStoreRegistrationSession(storeRegistrationSessionEntity);
        if (!storeRegistrationSessionEntity.getAddress().getCountry()
                .equals(storeRegistrationThirdStepRequestDTO.getAddress().getCountry())) {
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage());
        }
        AddressEntity addressEntity = authMapper.toAddressEntity(storeRegistrationThirdStepRequestDTO.getAddress());
        storeRegistrationSessionEntity.setAddress(addressEntity);
        storeRegistrationSessionRepository.saveAndFlush(storeRegistrationSessionEntity);
        return Boolean.TRUE;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public OperatorLoginResponseDTO storeRegistrationFourthStep(StoreRegistrationFourthStepRequestDTO storeRegistrationFourthStepRequestDTO) {
        StoreRegistrationSessionEntity storeRegistrationSessionEntity =
                fetchStoreRegistrationSessionEntity(storeRegistrationFourthStepRequestDTO.getRegistrationSessionId());
        validateStoreRegistrationSession(storeRegistrationSessionEntity);
        StoreEntity savedStoreEntity = storeService.addStore(storeRegistrationFourthStepRequestDTO, storeRegistrationSessionEntity);
        OperatorLoginResponseDTO operatorLoginResponseDTO = createAndSaveSession(savedStoreEntity.getOperators().getFirst());
        storeRegistrationSessionEntity.setIsRegistrationCompleted(Boolean.TRUE);
        storeRegistrationSessionRepository.saveAndFlush(storeRegistrationSessionEntity);
        return operatorLoginResponseDTO;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean sendForgottenPasswordLink(BaseOperatorPasswordModifyRequestDTO baseOperatorPasswordModifyRequestDTO) {
        OperatorEntity operatorEntity = fetchOperatorEntity(baseOperatorPasswordModifyRequestDTO.getEmail());
        if (operatorEntity == null) {
            return Boolean.TRUE;
        }
        ForgotPasswordSessionEntity forgotPasswordSessionEntity = new ForgotPasswordSessionEntity();
        forgotPasswordSessionEntity.setExpiry(LocalDateTime.now(ZoneOffset.UTC).plusMinutes(30));
        forgotPasswordSessionEntity.setOperator(operatorEntity);
        forgotPasswordSessionEntity.setIsUsed(Boolean.FALSE);
        ForgotPasswordSessionEntity savedEntity = forgotPasswordSessionRepository.saveAndFlush(forgotPasswordSessionEntity);
        emailForgottenPasswordLink(operatorEntity, savedEntity.getId());
        return Boolean.TRUE;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean updateForgottenPassword(OperatorForgottenPasswordModifyRequestDTO operatorForgottenPasswordModifyRequestDTO) {
        ForgotPasswordSessionEntity forgotPasswordSessionEntity =
                forgotPasswordSessionRepository.findById(operatorForgottenPasswordModifyRequestDTO.getPasswordChangeToken())
                .orElseThrow(() -> new ApiException(ExceptionErrorCode.ENTITY_NOT_FOUND.getCode(),
                        ExceptionErrorCode.ENTITY_NOT_FOUND.getMessage()));
        OperatorEntity operatorEntity = forgotPasswordSessionEntity.getOperator();
        if (operatorEntity == null) {
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage());
        }
        if (forgotPasswordSessionEntity.getExpiry().isBefore(LocalDateTime.now(ZoneOffset.UTC))) {
            throw new ApiException(ExceptionErrorCode.FORGOTTEN_PASSWORD_LINK_EXPIRED.getCode(),
                    ExceptionErrorCode.FORGOTTEN_PASSWORD_LINK_EXPIRED.getMessage());
        }
        if (Boolean.TRUE.equals(forgotPasswordSessionEntity.getIsUsed())) {
            throw new ApiException(ExceptionErrorCode.FORGOTTEN_PASSWORD_LINK_ALREADY_USED.getCode(),
                    ExceptionErrorCode.FORGOTTEN_PASSWORD_LINK_ALREADY_USED.getMessage());
        }
        clearAllSessions(operatorEntity);
        changePassword(operatorEntity, operatorForgottenPasswordModifyRequestDTO.getPassword());
        forgotPasswordSessionEntity.setIsUsed(Boolean.TRUE);
        forgotPasswordSessionRepository.saveAndFlush(forgotPasswordSessionEntity);
        sendChangePasswordConfirmationEmail(operatorEntity);
        return Boolean.TRUE;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean updatePassword(OperatorPasswordModifyRequestDTO operatorPasswordModifyRequestDTO) {
        OperatorEntity operatorEntity = operatorRepository.findByIdAndStoreId(operatorPasswordModifyRequestDTO.getOperatorId(),
                        operatorPasswordModifyRequestDTO.getStoreId())
                .orElseThrow(() -> new ApiException(ExceptionErrorCode.OPERATOR_NOT_FOUND.getCode(),
                        ExceptionErrorCode.OPERATOR_NOT_FOUND.getMessage()));
        if (!passwordEncoder.matches(operatorPasswordModifyRequestDTO.getCurrentPassword(), operatorEntity.getPassword())) {
            throw new ApiException(ExceptionErrorCode.INVALID_CURRENT_PASSWORD.getCode(),
                    ExceptionErrorCode.INVALID_CURRENT_PASSWORD.getMessage());
        }
        if (operatorPasswordModifyRequestDTO.getLogoutAllDevices()) {
            clearAllSessions(operatorEntity);
        }
        changePassword(operatorEntity, operatorPasswordModifyRequestDTO.getPassword());
        sendChangePasswordConfirmationEmail(operatorEntity);
        return Boolean.TRUE;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public OperatorLoginResponseDTO login(AuthRequestDTO authRequestDTO) {
        OperatorEntity operatorEntity = fetchOperatorEntity(authRequestDTO.getEmail());
        if (operatorEntity == null || authRequestDTO.getPassword() == null || authRequestDTO.getPassword().isBlank() ||
                operatorEntity.getPassword() == null || operatorEntity.getPassword().isBlank() ||
                !passwordEncoder.matches(authRequestDTO.getPassword(), operatorEntity.getPassword())) {
            throw new ApiException(ExceptionErrorCode.INVALID_EMAIL_OR_PASSWORD.getCode(),
                    ExceptionErrorCode.INVALID_EMAIL_OR_PASSWORD.getMessage());
        }
        return createAndSaveSession(operatorEntity);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean logout(StoreLogoutRequestDTO storeLogoutRequestDTO) {
        SessionEntity session = sessionRepository.findById(storeLogoutRequestDTO.getToken())
                .orElseThrow(() -> new ApiException(ExceptionErrorCode.ENTITY_NOT_FOUND.getCode(),
                        ExceptionErrorCode.ENTITY_NOT_FOUND.getMessage()
                ));
        sessionRepository.delete(session);
        return Boolean.TRUE;
    }

    private StoreRegistrationSessionEntity fetchStoreRegistrationSessionEntity(String registrationSessionId) {
        return storeRegistrationSessionRepository.findById(registrationSessionId)
                .orElseThrow(() -> new ApiException(ExceptionErrorCode.REGISTRATION_EMAIL_VERIFICATION_SESSION_DOES_NOT_EXIST.getCode(),
                        ExceptionErrorCode.REGISTRATION_EMAIL_VERIFICATION_SESSION_DOES_NOT_EXIST.getMessage()
                ));
    }

    private void validateStoreRegistrationSession(StoreRegistrationSessionEntity storeRegistrationSessionEntity) {
        if (!Boolean.TRUE.equals(storeRegistrationSessionEntity.getIsVerificationPassed())) {
            throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                    ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage());
        }
        if (Boolean.TRUE.equals(storeRegistrationSessionEntity.getIsRegistrationCompleted())) {
            throw new ApiException(ExceptionErrorCode.STORE_REGISTRATION_SESSION_HAS_BEEN_USED.getCode(),
                    ExceptionErrorCode.STORE_REGISTRATION_SESSION_HAS_BEEN_USED.getMessage());
        }
    }

    private ApiException validateStoreRegistrationVerificationSession(StoreRegistrationSessionEntity storeRegistrationSessionEntity,
                                                          StoreRegistrationSecondStepRequestDTO storeRegistrationSecondStepRequestDTO) {
        ApiException apiException = null;
        if (Boolean.TRUE.equals(storeRegistrationSessionEntity.getIsVerificationPassed())) {
            apiException = new ApiException(ExceptionErrorCode.REGISTRATION_EMAIL_VERIFICATION_SESSION_ALREADY_USED.getCode(),
                    ExceptionErrorCode.REGISTRATION_EMAIL_VERIFICATION_SESSION_ALREADY_USED.getMessage());
        } else if (storeRegistrationSessionEntity.getAttemptCount() > VERIFICATION_CODE_MAX_ATTEMPTS) {
            apiException = new ApiException(ExceptionErrorCode.REGISTRATION_EMAIL_VERIFICATION_MAXIMUM_ATTEMPTS_EXCEEDED.getCode(),
                    ExceptionErrorCode.REGISTRATION_EMAIL_VERIFICATION_MAXIMUM_ATTEMPTS_EXCEEDED.getMessage());
        } else if (LocalDateTime.now(ZoneOffset.UTC).isAfter(storeRegistrationSessionEntity.getExpiry())) {
            apiException = new ApiException(ExceptionErrorCode.REGISTRATION_EMAIL_VERIFICATION_EXPIRED_SESSION.getCode(),
                    ExceptionErrorCode.REGISTRATION_EMAIL_VERIFICATION_EXPIRED_SESSION.getMessage());
        } else if (!storeRegistrationSecondStepRequestDTO.getVerificationCode().equals(storeRegistrationSessionEntity.getVerificationCode())) {
            apiException = new ApiException(ExceptionErrorCode.REGISTRATION_EMAIL_VERIFICATION_INCORRECT_CODE.getCode(),
                    ExceptionErrorCode.REGISTRATION_EMAIL_VERIFICATION_INCORRECT_CODE.getMessage());
        }

        // This condition needs to be separated from the previous conditions to prevent account enumeration attacks
        if (apiException == null && operatorRepository.existsByEmailIgnoreCase(storeRegistrationSessionEntity.getEmail())) {
            apiException = new ApiException(ExceptionErrorCode.REGISTRATION_EMAIL_VERIFICATION_EMAIL_ALREADY_REGISTERED.getCode(),
                    ExceptionErrorCode.REGISTRATION_EMAIL_VERIFICATION_EMAIL_ALREADY_REGISTERED.getMessage());
        }
        return apiException;
    }

    private OperatorLoginResponseDTO createAndSaveSession(OperatorEntity operatorEntity) {
        SessionEntity sessionEntity = new SessionEntity();
        sessionEntity.setExpiry(LocalDateTime.now(ZoneOffset.UTC).plusDays(DEFAULT_OPERATOR_SESSION_LENGTH_IN_DAYS));
        sessionEntity.setOperator(operatorEntity);
        SessionEntity savedSessionEntity = sessionRepository.saveAndFlush(sessionEntity);
        String storeCountry = operatorEntity.getStore().getAddress().getCountry();
        SupportedCountryEntity supportedCountryEntity = supportedCountriesHelper.fetchSupportedCountryEntity(storeCountry);
        OperatorLoginResponseDTO operatorLoginResponseDTO = new OperatorLoginResponseDTO();
        operatorLoginResponseDTO.setToken(savedSessionEntity.getId());
        operatorLoginResponseDTO.setStoreId(operatorEntity.getStore().getId());
        operatorLoginResponseDTO.setOperatorId(operatorEntity.getId());
        operatorLoginResponseDTO.setRole(operatorEntity.getRole());
        operatorLoginResponseDTO.setFirstName(operatorEntity.getFirstName());
        operatorLoginResponseDTO.setLastName(operatorEntity.getLastName());
        operatorLoginResponseDTO.setStoreCountry(storeCountry);
        operatorLoginResponseDTO.setStoreCountryNameCode(supportedCountryEntity.getCountryCode());
        operatorLoginResponseDTO.setStoreRegionCode(supportedCountryEntity.getRegionCode());
        operatorLoginResponseDTO.setStoreCurrency(operatorEntity.getStore().getCurrency());
        operatorLoginResponseDTO.setStoreLocale(operatorEntity.getStore().getLocale());
        operatorLoginResponseDTO.setOperatorLocale(operatorEntity.getLocale());
        return operatorLoginResponseDTO;
    }

    private OperatorEntity fetchOperatorEntity(String email) {
        return operatorRepository.findByEmailIgnoreCase(email);
    }

    private void changePassword(OperatorEntity operatorEntity, String password) {
        if (!PasswordValidatorUtil.isValid(password)) {
            throw new ApiException(ExceptionErrorCode.INVALID_PASSWORD.getCode(),
                    ExceptionErrorCode.INVALID_PASSWORD.getMessage());
        }
        if (passwordEncoder.matches(password, operatorEntity.getPassword())) {
            throw new ApiException(ExceptionErrorCode.CHANGING_PASSWORD_TO_SAME_PASSWORD.getCode(),
                    ExceptionErrorCode.CHANGING_PASSWORD_TO_SAME_PASSWORD.getMessage());
        }
        operatorEntity.setPassword(passwordEncoder.encode(password));
        operatorRepository.saveAndFlush(operatorEntity);
    }

    private void clearAllSessions(OperatorEntity operatorEntity) {
        if (operatorEntity.getSessions() != null) {
            operatorEntity.getSessions().clear();
        }
    }

    private void emailForgottenPasswordLink(OperatorEntity operatorEntity, String sessionId) {
        Context context = new Context();
        context.setVariable("firstName", operatorEntity.getFirstName());
        String operatorLocale = operatorEntity.getLocale();
        context.setVariable("resetLink", dccoveApplicationUrl + "/reset-password/" + sessionId +
                "?lang=" + operatorLocale);
        messageHelper.processAndSendEmail(FORGOTTEN_PASSWORD.name(), operatorLocale,
                context, operatorEntity.getEmail(), null);
    }

    private void sendChangePasswordConfirmationEmail(OperatorEntity operatorEntity) {
        Context context = new Context();
        context.setVariable("firstName", operatorEntity.getFirstName());
        messageHelper.processAndSendEmail(PASSWORD_CHANGED.name(), operatorEntity.getLocale(),
                context, operatorEntity.getEmail(), null);
    }

    private void sendVerificationCodeByEmail(String verificationCode, String recipientEmail, String locale) {
        Context context = new Context();
        context.setVariable("verificationCode", verificationCode);
        messageHelper.processAndSendEmail(EMAIL_VERIFICATION_REGISTRATION.name(), locale,
                context, recipientEmail, null);
    }
}
