package com.dccove.backend.helper;

import com.dccove.backend.constant.ItemTypeEnum;
import com.dccove.backend.dto.response.ItemQueryResponseDTO;
import com.dccove.backend.dto.response.ItemsWithCategoriesQueryResponseDTO;
import com.dccove.backend.dto.response.OrderItemQueryResponseDTO;
import com.dccove.backend.dto.response.OrderItemsWithCategoriesQueryResponseDTO;
import com.dccove.backend.entity.OrderItemEntity;
import com.dccove.backend.mapper.OrderItemMapper;
import org.mapstruct.Named;
import org.springframework.stereotype.Component;

import java.text.Collator;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Component
public class ItemHelper {

    private final OrderItemMapper orderItemMapper;

    public ItemHelper(OrderItemMapper orderItemMapper) {
        this.orderItemMapper = orderItemMapper;
    }

    public ItemsWithCategoriesQueryResponseDTO groupItemsByCategory(List<ItemQueryResponseDTO> items, String localeString) {
        Locale locale = Locale.forLanguageTag(localeString);
        Collator collator = Collator.getInstance(locale);
        collator.setStrength(Collator.SECONDARY);
        Map<String, List<ItemQueryResponseDTO>> groupedItems = items.stream().collect(Collectors.groupingBy(
                ItemQueryResponseDTO::getCategory));
        groupedItems.values().forEach(list ->
                list.sort(Comparator.comparing(
                        ItemQueryResponseDTO::getName,
                        collator
                ))
        );
        ItemsWithCategoriesQueryResponseDTO response = new ItemsWithCategoriesQueryResponseDTO();
        response.setDryCleaningItems(groupedItems.getOrDefault(ItemTypeEnum.DRY_CLEANING.name(), List.of()));
        response.setWashAndFoldItems(groupedItems.getOrDefault(ItemTypeEnum.WASH_AND_FOLD.name(), List.of()));
        response.setIroningItems(groupedItems.getOrDefault(ItemTypeEnum.IRONING.name(), List.of()));
        response.setHouseholdItems(groupedItems.getOrDefault(ItemTypeEnum.HOUSEHOLD.name(), List.of()));
        response.setAlterationsItems(groupedItems.getOrDefault(ItemTypeEnum.ALTERATIONS.name(), List.of()));
        response.setOthersItems(groupedItems.getOrDefault(ItemTypeEnum.OTHERS.name(), List.of()));
        return response;
    }

    @Named("groupOrderItemsByCategory")
    public OrderItemsWithCategoriesQueryResponseDTO groupOrderItemsByCategory(
            List<OrderItemEntity> items) {
        if (items == null || items.isEmpty()) {
            return new OrderItemsWithCategoriesQueryResponseDTO();
        }
        Locale locale = Locale.forLanguageTag(items.getFirst().getOrder().getStore().getLocale());
        Collator collator = Collator.getInstance(locale);
        collator.setStrength(Collator.SECONDARY);
        List<OrderItemQueryResponseDTO> itemDtos = orderItemMapper.toDtoList(items);
        Map<String, List<OrderItemQueryResponseDTO>> groupedItems = itemDtos.stream().collect(Collectors.groupingBy(
                OrderItemQueryResponseDTO::getCategory));
        groupedItems.values().forEach(list ->
                list.sort(Comparator.comparing(
                        OrderItemQueryResponseDTO::getName,
                        collator
                ))
        );
        OrderItemsWithCategoriesQueryResponseDTO response = new OrderItemsWithCategoriesQueryResponseDTO();
        response.setDryCleaningItems(groupedItems.getOrDefault(ItemTypeEnum.DRY_CLEANING.name(), List.of()));
        response.setWashAndFoldItems(groupedItems.getOrDefault(ItemTypeEnum.WASH_AND_FOLD.name(), List.of()));
        response.setIroningItems(groupedItems.getOrDefault(ItemTypeEnum.IRONING.name(), List.of()));
        response.setHouseholdItems(groupedItems.getOrDefault(ItemTypeEnum.HOUSEHOLD.name(), List.of()));
        response.setAlterationsItems(groupedItems.getOrDefault(ItemTypeEnum.ALTERATIONS.name(), List.of()));
        response.setOthersItems(groupedItems.getOrDefault(ItemTypeEnum.OTHERS.name(), List.of()));
        return response;
    }
}
