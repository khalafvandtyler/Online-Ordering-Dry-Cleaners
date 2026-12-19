package com.dccove.backend.service;

import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.ItemsWithCategoriesQueryResponseDTO;

public interface ItemService {

    String addItem(ItemAddRequestDTO itemAddRequestDTO);

    String editItem(ItemModifyRequestDTO itemModifyRequestDTO);

    ItemsWithCategoriesQueryResponseDTO queryOrSearchItems(BaseSearchStoreRequestDTO baseSearchStoreRequestDTO);

    Boolean deleteItem(ItemRemoveRequestDTO itemRemoveRequestDTO);

}
