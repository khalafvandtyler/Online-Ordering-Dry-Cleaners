package com.dccove.backend.controller;

import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.ItemsWithCategoriesQueryResponseDTO;
import com.dccove.backend.handler.ApiResponse;
import com.dccove.backend.service.ItemService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ItemController {

    private final ItemService itemService;

    public ItemController(ItemService itemService) {
        this.itemService = itemService;
    }

    @PostMapping("/api/item/add/v1")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<String> addItem(@Valid @RequestBody ItemAddRequestDTO itemAddRequestDTO) throws Exception {
        return ApiResponse.ok(itemService.addItem(itemAddRequestDTO));
    }

    @PostMapping("/api/item/modify/v1")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<String> editItem(@Valid @RequestBody ItemModifyRequestDTO itemModifyRequestDTO) throws Exception {
        return ApiResponse.ok(itemService.editItem(itemModifyRequestDTO));
    }

    @PostMapping("/api/item/query-all-or-search/v1")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<ItemsWithCategoriesQueryResponseDTO> queryOrSearchItems(
            @Valid @RequestBody BaseSearchStoreRequestDTO baseSearchStoreRequestDTO) throws Exception {
        return ApiResponse.ok(itemService.queryOrSearchItems(baseSearchStoreRequestDTO));
    }

    @PostMapping("/api/item/remove/v1")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Boolean> deleteItem(@Valid @RequestBody ItemRemoveRequestDTO itemRemoveRequestDTO)
            throws Exception {
        return ApiResponse.ok(itemService.deleteItem(itemRemoveRequestDTO));
    }

}
