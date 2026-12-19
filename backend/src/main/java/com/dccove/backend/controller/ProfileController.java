package com.dccove.backend.controller;

import com.dccove.backend.dto.request.BaseRequestDTO;
import com.dccove.backend.dto.request.ProfileModifyRequestDTO;
import com.dccove.backend.dto.response.OperatorQueryResponseDTO;
import com.dccove.backend.handler.ApiResponse;
import com.dccove.backend.service.ProfileService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @PostMapping("/api/profile/modify/v1")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'STAFF')")
    public ApiResponse<Boolean> modifyProfile(
            @Valid @RequestBody ProfileModifyRequestDTO profileModifyRequestDTO) throws Exception {
        return ApiResponse.ok(profileService.modifyProfile(profileModifyRequestDTO));
    }

    @PostMapping("/api/profile/query-info-by-id/v1")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'STAFF')")
    public ApiResponse<OperatorQueryResponseDTO> queryProfile(
            @Valid @RequestBody BaseRequestDTO baseRequestDTO) throws Exception {
        return ApiResponse.ok(profileService.queryProfile(baseRequestDTO));
    }

}
