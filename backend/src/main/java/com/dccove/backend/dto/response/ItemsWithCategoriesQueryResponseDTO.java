package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.util.List;

@Getter
@Setter
@ToString
public class ItemsWithCategoriesQueryResponseDTO {

    private List<ItemQueryResponseDTO> dryCleaningItems = List.of();

    private List<ItemQueryResponseDTO> washAndFoldItems = List.of();

    private List<ItemQueryResponseDTO> ironingItems = List.of();

    private List<ItemQueryResponseDTO> householdItems = List.of();

    private List<ItemQueryResponseDTO> alterationsItems = List.of();

    private List<ItemQueryResponseDTO> othersItems = List.of();
}
