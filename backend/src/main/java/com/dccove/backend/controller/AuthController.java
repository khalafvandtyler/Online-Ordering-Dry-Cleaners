package com.dccove.backend.controller;

import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.OperatorLoginResponseDTO;
import com.dccove.backend.dto.response.StoreRegistrationFirstStepResponseDTO;
import com.dccove.backend.handler.ApiResponse;
import com.dccove.backend.service.AuthService;
import com.dccove.backend.service.OperatorService;
import com.stripe.exception.StripeException;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AuthController {

    private final AuthService authService;
    private final OperatorService operatorService;

    public AuthController(AuthService authService,
                          OperatorService operatorService) {
        this.authService = authService;
        this.operatorService = operatorService;
    }

    @PostMapping("/api/store/registration-first-step/v1")
    public ApiResponse<StoreRegistrationFirstStepResponseDTO> storeRegistrationFirstStep(
            @Valid @RequestBody StoreRegistrationFirstStepRequestDTO storeRegistrationFirstStepRequestDTO) {
        return ApiResponse.ok(authService.storeRegistrationFirstStep(storeRegistrationFirstStepRequestDTO));
    }

    @PostMapping("/api/store/registration-second-step/v1")
    public ApiResponse<Boolean> storeRegistrationSecondStep(
            @Valid @RequestBody StoreRegistrationSecondStepRequestDTO storeRegistrationSecondStepRequestDTO) {
        return ApiResponse.ok(authService.storeRegistrationSecondStep(storeRegistrationSecondStepRequestDTO));
    }

    @PostMapping("/api/store/registration-third-step/v1")
    public ApiResponse<Boolean> storeRegistrationThirdStep(
            @Valid @RequestBody StoreRegistrationThirdStepRequestDTO storeRegistrationThirdStepRequestDTO) {
        return ApiResponse.ok(authService.storeRegistrationThirdStep(storeRegistrationThirdStepRequestDTO));
    }

    @PostMapping("/api/store/registration-fourth-step/v1")
    public ApiResponse<OperatorLoginResponseDTO> storeRegistrationFourthStep(
            @Valid @RequestBody StoreRegistrationFourthStepRequestDTO storeRegistrationFourthStepRequestDTO) {
        return ApiResponse.ok(authService.storeRegistrationFourthStep(storeRegistrationFourthStepRequestDTO));
    }

    @PostMapping("/api/operator/login/v1")
    public ApiResponse<OperatorLoginResponseDTO> login(@Valid @RequestBody AuthRequestDTO request) {
        return ApiResponse.ok(authService.login(request));
    }

    @PostMapping("/api/operator/logout/v1")
    public ApiResponse<Boolean> logout(@Valid @RequestBody StoreLogoutRequestDTO storeLogoutRequestDTO) {
        return ApiResponse.ok(authService.logout(storeLogoutRequestDTO));
    }

    @PostMapping("/api/operator/send-forgotten-password-link/v1")
    public ApiResponse<Boolean> sendForgottenPasswordLink(
            @Valid @RequestBody BaseOperatorPasswordModifyRequestDTO baseOperatorPasswordModifyRequestDTO) {
        return ApiResponse.ok(authService.sendForgottenPasswordLink(baseOperatorPasswordModifyRequestDTO));
    }

    @PostMapping("/api/operator/modify-forgotten-password/v1")
    public ApiResponse<Boolean> updateForgottenPassword(
            @Valid @RequestBody OperatorForgottenPasswordModifyRequestDTO operatorForgottenPasswordModifyRequestDTO) {
        return ApiResponse.ok(authService.updateForgottenPassword(operatorForgottenPasswordModifyRequestDTO));
    }

    @PostMapping("/api/operator/modify-password/v1")
    public ApiResponse<Boolean> updatePassword(
            @Valid @RequestBody OperatorPasswordModifyRequestDTO operatorPasswordModifyRequestDTO) {
        return ApiResponse.ok(authService.updatePassword(operatorPasswordModifyRequestDTO));
    }

    @PostMapping("/api/operator/set-password/v1")
    public ApiResponse<Boolean> setOperatorPassword(
            @Valid @RequestBody OperatorSetPasswordModifyRequestDTO operatorSetPasswordModifyRequestDTO) throws Exception {
        return ApiResponse.ok(operatorService.setOperatorPassword(operatorSetPasswordModifyRequestDTO));
    }
}


