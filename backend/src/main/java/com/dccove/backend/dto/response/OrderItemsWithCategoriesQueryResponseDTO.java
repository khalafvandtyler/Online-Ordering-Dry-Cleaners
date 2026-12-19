package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.util.List;

@Getter
@Setter
@ToString
public class OrderItemsWithCategoriesQueryResponseDTO {

    private List<OrderItemQueryResponseDTO> dryCleaningItems = List.of();

    private List<OrderItemQueryResponseDTO> washAndFoldItems = List.of();

    private List<OrderItemQueryResponseDTO> ironingItems = List.of();

    private List<OrderItemQueryResponseDTO> householdItems = List.of();

    private List<OrderItemQueryResponseDTO> alterationsItems = List.of();

    private List<OrderItemQueryResponseDTO> othersItems = List.of();
}
