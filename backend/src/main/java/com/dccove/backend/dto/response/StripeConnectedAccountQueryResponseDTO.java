package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class StripeConnectedAccountQueryResponseDTO {

    private String accountLinkUrl;

    private Boolean hasStartedOnboarding;

    private Boolean isPayoutsEnabled;
}
