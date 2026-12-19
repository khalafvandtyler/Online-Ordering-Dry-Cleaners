package com.dccove.backend.controller;

import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.DiscountQueryResponseDTO;
import com.dccove.backend.handler.ApiResponse;
import com.dccove.backend.service.DiscountService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class DiscountController {

    private final DiscountService discountService;

    public DiscountController(DiscountService discountService) {
        this.discountService = discountService;
    }

    @PostMapping("/api/discount/add/v1")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<String> addDiscount(@Valid @RequestBody DiscountAddRequestDTO discountAddRequestDTO)
            throws Exception {
        return ApiResponse.ok(discountService.addDiscount(discountAddRequestDTO));
    }

    @PostMapping("/api/discount/modify/v1")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<String> editDiscount(@Valid @RequestBody DiscountModifyRequestDTO discountModifyRequestDTO)
            throws Exception {
        return ApiResponse.ok(discountService.editDiscount(discountModifyRequestDTO));
    }

    @PostMapping("/api/discount/query-all-or-search/v1")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<DiscountQueryResponseDTO>> queryOrSearchDiscounts(
            @Valid @RequestBody DiscountQueryRequestDTO discountQueryRequestDTO) throws Exception {
        return ApiResponse.ok(discountService.queryOrSearchDiscounts(discountQueryRequestDTO));
    }

    @PostMapping("/api/discount/query-online-discount-info-by-code/v1")
    public ApiResponse<DiscountQueryResponseDTO> queryOnlineDiscountByCode(
            @Valid @RequestBody DiscountQueryByCodeRequestDTO discountQueryByCodeRequestDTO) throws Exception {
        return ApiResponse.ok(discountService.queryOnlineDiscountByCode(discountQueryByCodeRequestDTO));
    }

    @PostMapping("/api/discount/remove/v1")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Boolean> deleteDiscount(
            @Valid @RequestBody BaseDiscountRequestDTO baseDiscountRequestDTO) throws Exception {
        return ApiResponse.ok(discountService.deleteDiscount(baseDiscountRequestDTO));
    }
}
