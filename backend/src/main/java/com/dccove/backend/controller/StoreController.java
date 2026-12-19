package com.dccove.backend.controller;

import com.dccove.backend.dto.request.BaseRequestDTO;
import com.dccove.backend.dto.request.BaseStoreRequestDTO;
import com.dccove.backend.dto.request.StoreQueryByDccoveStoreNameRequestDTO;
import com.dccove.backend.dto.request.StoreModifyRequestDTO;
import com.dccove.backend.dto.response.StoreQueryResponseDTO;
import com.dccove.backend.dto.response.StoreSchedulePickupQueryResponseDTO;
import com.dccove.backend.handler.ApiResponse;
import com.dccove.backend.service.StoreService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
public class StoreController {

    private final StoreService storeService;

    public StoreController(StoreService storeService) {
        this.storeService = storeService;
    }

    @PostMapping("/api/store/query-info/v1")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<StoreQueryResponseDTO> queryStore(@Valid @RequestBody BaseRequestDTO baseRequestDTO)
            throws Exception {
        return ApiResponse.ok(storeService.queryStore(baseRequestDTO));
    }

    @GetMapping("/api/store/query-info-by-dccove-store-name/v1")
    public ApiResponse<StoreQueryResponseDTO> queryStoreByDccoveStoreName(
            @RequestParam @NotBlank(message = "DC Cove store name is required") String dccoveStoreName) throws Exception {
        StoreQueryByDccoveStoreNameRequestDTO request = new StoreQueryByDccoveStoreNameRequestDTO();
        request.setDccoveStoreName(dccoveStoreName);
        return ApiResponse.ok(storeService.queryByDcCoveStoreName(request));
    }

    @PostMapping("/api/store/query-business-hours-in-upcoming-days/v1")
    public ApiResponse<StoreSchedulePickupQueryResponseDTO> queryBusinessHoursInUpcomingDays(
            @Valid @RequestBody BaseStoreRequestDTO baseStoreRequestDTO) throws Exception {
        return ApiResponse.ok(storeService.queryBusinessHoursInUpcomingDays(baseStoreRequestDTO));
    }

    @PostMapping("/api/store/modify/v1")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Boolean> updateStore(
            @Valid @RequestBody StoreModifyRequestDTO storeModifyRequestDTO) throws Exception {
        return ApiResponse.ok(storeService.updateStore(storeModifyRequestDTO));
    }

}
