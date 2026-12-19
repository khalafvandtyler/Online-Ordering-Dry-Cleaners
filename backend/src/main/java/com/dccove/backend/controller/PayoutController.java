package com.dccove.backend.controller;

import com.dccove.backend.dto.request.PayoutQueryRequestDTO;
import com.dccove.backend.dto.response.PayoutQueryResponseDTO;
import com.dccove.backend.handler.PagedApiResponse;
import com.dccove.backend.service.PayoutService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;


@RestController
public class PayoutController {

    private final PayoutService payoutService;

    public PayoutController(PayoutService payoutService) {
        this.payoutService = payoutService;
    }

    @PostMapping("/api/payout/query-all-or-search/v1")
    @PreAuthorize("hasRole('ADMIN')")
    public PagedApiResponse<PayoutQueryResponseDTO> queryPayouts(
            @Valid @RequestBody PayoutQueryRequestDTO payoutQueryRequestDTO) throws Exception {
        return payoutService.queryPayouts(payoutQueryRequestDTO);
    }

}
