package com.dccove.backend.service;

import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.OperatorLoginResponseDTO;
import com.dccove.backend.dto.response.StoreRegistrationFirstStepResponseDTO;
import com.stripe.exception.StripeException;
import jakarta.validation.Valid;

public interface AuthService {

    StoreRegistrationFirstStepResponseDTO storeRegistrationFirstStep(StoreRegistrationFirstStepRequestDTO storeRegistrationFirstStepRequestDTO);

    Boolean storeRegistrationSecondStep(StoreRegistrationSecondStepRequestDTO storeRegistrationSecondStepRequestDTO);

    Boolean storeRegistrationThirdStep(StoreRegistrationThirdStepRequestDTO storeRegistrationThirdStepRequestDTO);

    OperatorLoginResponseDTO storeRegistrationFourthStep(StoreRegistrationFourthStepRequestDTO storeRegistrationFourthStepRequestDTO);

    OperatorLoginResponseDTO login(AuthRequestDTO request);

    Boolean logout(StoreLogoutRequestDTO storeLogoutRequestDTO);

    Boolean sendForgottenPasswordLink(BaseOperatorPasswordModifyRequestDTO baseOperatorPasswordModifyRequestDTO);

    Boolean updateForgottenPassword(OperatorForgottenPasswordModifyRequestDTO operatorForgottenPasswordModifyRequestDTO);

    Boolean updatePassword(OperatorPasswordModifyRequestDTO operatorPasswordModifyRequestDTO);

}
