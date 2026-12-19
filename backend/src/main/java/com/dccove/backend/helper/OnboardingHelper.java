package com.dccove.backend.helper;

import com.dccove.backend.config.StripeClientFactory;
import com.dccove.backend.constant.RoleTypeEnum;
import com.dccove.backend.entity.StoreEntity;
import com.dccove.backend.handler.RequestContext;
import com.dccove.backend.repository.StoreRepository;
import com.stripe.StripeClient;
import com.stripe.exception.StripeException;
import com.stripe.model.Account;
import org.springframework.stereotype.Component;

@Component
public class OnboardingHelper {

    private final StoreRepository storeRepository;
    private final RequestContext requestContext;
    private final StripeHelper stripeHelper;

    public OnboardingHelper(StoreRepository storeRepository,
                            RequestContext requestContext,
                            StripeHelper stripeHelper) {
        this.storeRepository = storeRepository;
        this.requestContext = requestContext;
        this.stripeHelper = stripeHelper;
    }

    public Boolean isOnboardingCompleted(StoreEntity storeEntity) {
        if (Boolean.TRUE.equals(storeEntity.getIsOnboardingCompleted()) ||
                !RoleTypeEnum.ADMIN.name().equals(requestContext.getOperatorRole())) {
            return Boolean.TRUE;
        }
        boolean hasItems = storeEntity.getItems() != null && !storeEntity.getItems().isEmpty();
        boolean hasBusinessHours = storeEntity.getBusinessHours() != null
                && !storeEntity.getBusinessHours().isEmpty();
        if (hasItems && hasBusinessHours && stripeHelper.checkIfStoreHasCompletedStripeFinancials(storeEntity)) {
            storeEntity.setIsOnboardingCompleted(Boolean.TRUE);
            storeRepository.saveAndFlush(storeEntity);
            return Boolean.TRUE;
        }
        return Boolean.FALSE;
    }
}
