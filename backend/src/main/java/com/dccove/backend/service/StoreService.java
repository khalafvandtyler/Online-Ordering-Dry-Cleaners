package com.dccove.backend.service;

import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.StoreQueryResponseDTO;
import com.dccove.backend.dto.response.StoreSchedulePickupQueryResponseDTO;
import com.dccove.backend.entity.StoreEntity;
import com.dccove.backend.entity.StoreRegistrationSessionEntity;
import com.stripe.exception.StripeException;

public interface StoreService {

    StoreEntity addStore(StoreRegistrationFourthStepRequestDTO storeRegistrationFourthStepRequestDTO,
                         StoreRegistrationSessionEntity storeRegistrationSessionEntity);

    Boolean updateStore(StoreModifyRequestDTO storeModifyRequestDTO);

    StoreQueryResponseDTO queryStore(BaseRequestDTO baseRequestDTO);

    StoreQueryResponseDTO queryByDcCoveStoreName(StoreQueryByDccoveStoreNameRequestDTO storeQueryByDccoveStoreNameRequestDTO);

    StoreSchedulePickupQueryResponseDTO queryBusinessHoursInUpcomingDays(BaseStoreRequestDTO baseStoreRequestDTO);
}
