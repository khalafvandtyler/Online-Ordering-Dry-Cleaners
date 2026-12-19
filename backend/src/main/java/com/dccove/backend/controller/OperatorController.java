package com.dccove.backend.controller;

import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.OperatorQueryResponseDTO;
import com.dccove.backend.handler.ApiResponse;
import com.dccove.backend.service.OperatorService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class OperatorController {

    private final OperatorService operatorService;

    public OperatorController(OperatorService operatorService) {
        this.operatorService = operatorService;
    }

    @PostMapping("/api/operator/add/v1")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<String> addOperator(
            @Valid @RequestBody OperatorAddRequestDTO operatorAddRequestDTO) throws Exception {
        return ApiResponse.ok(operatorService.addOperator(operatorAddRequestDTO));
    }

    @PostMapping("/api/operator/modify/v1")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<OperatorQueryResponseDTO> modifyOperator(
            @Valid @RequestBody OperatorModifyRequestDTO operatorModifyRequestDTO) throws Exception {
        return ApiResponse.ok(operatorService.modifyOperator(operatorModifyRequestDTO));
    }

    @PostMapping("/api/operator/query-all-or-search/v1")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<OperatorQueryResponseDTO>> queryOrSearchOperators(
            @Valid @RequestBody OperatorQueryRequestDTO operatorQueryRequestDTO) throws Exception {
        return ApiResponse.ok(operatorService.queryOrSearchOperators(operatorQueryRequestDTO));
    }

    @PostMapping("/api/operator/remove/v1")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Boolean> removeOperator(
            @Valid @RequestBody BaseOperatorRequestDTO baseOperatorRequestDTO) throws Exception {
        return ApiResponse.ok(operatorService.removeOperator(baseOperatorRequestDTO));
    }
}
