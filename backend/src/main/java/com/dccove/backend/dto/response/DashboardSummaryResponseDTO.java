package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class DashboardSummaryResponseDTO {

    private String storeWebsiteAddress;

    private OngoingOrdersItemsSummaryResponseDTO ongoingOrdersItemsSummary;

    private OngoingOrdersItemsSummaryResponseDTO delayedOngoingOrdersItemsSummary;

    private Boolean isOnboardingCompleted;
}
