package com.dccove.backend.service;

import com.dccove.backend.dto.request.PayoutQueryRequestDTO;
import com.dccove.backend.dto.response.PayoutQueryResponseDTO;
import com.dccove.backend.handler.PagedApiResponse;

public interface PayoutService {

    PagedApiResponse<PayoutQueryResponseDTO> queryPayouts(PayoutQueryRequestDTO payoutQueryRequestDTO);

}
