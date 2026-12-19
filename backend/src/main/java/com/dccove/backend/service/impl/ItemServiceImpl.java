package com.dccove.backend.service.impl;

import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.constant.SalesChannelEnum;
import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.ItemsWithCategoriesQueryResponseDTO;
import com.dccove.backend.entity.ItemEntity;
import com.dccove.backend.entity.StoreEntity;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.helper.ItemHelper;
import com.dccove.backend.helper.StoreHelper;
import com.dccove.backend.mapper.ItemMapper;
import com.dccove.backend.repository.ItemRepository;
import com.dccove.backend.service.ItemService;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class ItemServiceImpl implements ItemService {

    private final ItemRepository itemRepository;
    private final StoreHelper storeHelper;
    private final ItemMapper itemMapper;
    private final ItemHelper itemHelper;

    public ItemServiceImpl(ItemRepository itemRepository,
                           StoreHelper storeHelper,
                           ItemMapper itemMapper,
                           ItemHelper itemHelper) {
        this.itemRepository = itemRepository;
        this.storeHelper = storeHelper;
        this.itemMapper = itemMapper;
        this.itemHelper = itemHelper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public String addItem(ItemAddRequestDTO itemAddRequestDTO) {
        validateUniqueForCreate(itemAddRequestDTO.getName(), itemAddRequestDTO.getCategory(),
                itemAddRequestDTO.getStoreId());
        StoreEntity storeEntity = storeHelper.fetchStoreEntity(itemAddRequestDTO.getStoreId());
        ItemEntity itemEntity = itemMapper.toEntity(itemAddRequestDTO);
        itemEntity.setCurrency(storeEntity.getCurrency());
        itemEntity.setSalesChannel(SalesChannelEnum.ONLINE.name());
        itemEntity.setStore(storeEntity);
        ItemEntity savedItemEntity = itemRepository.saveAndFlush(itemEntity);
        return savedItemEntity.getId();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public String editItem(ItemModifyRequestDTO itemModifyRequestDTO) {
        validateUniqueForUpdate(itemModifyRequestDTO.getName(), itemModifyRequestDTO.getCategory(),
                itemModifyRequestDTO.getStoreId(), itemModifyRequestDTO.getId());
        ItemEntity itemEntity = fetchItemEntity(itemModifyRequestDTO.getId(), itemModifyRequestDTO.getStoreId());
        itemMapper.updateFromDto(itemModifyRequestDTO, itemEntity);
        ItemEntity savedItemEntity = itemRepository.saveAndFlush(itemEntity);
        return savedItemEntity.getId();
    }

    @Override
    @Transactional(readOnly = true)
    public ItemsWithCategoriesQueryResponseDTO queryOrSearchItems(BaseSearchStoreRequestDTO baseSearchStoreRequestDTO) {
        List<ItemEntity> itemEntities;
        if (baseSearchStoreRequestDTO.getSearchTerm() != null && !baseSearchStoreRequestDTO.getSearchTerm().isBlank()) {
            itemEntities = itemRepository.findAll(searchItemsByStoreId(baseSearchStoreRequestDTO.getSearchTerm(),
                    baseSearchStoreRequestDTO.getStoreId()));
        } else {
            itemEntities = itemRepository.findAllByStoreId(baseSearchStoreRequestDTO.getStoreId());
        }
        if (itemEntities == null || itemEntities.isEmpty()) {
            return new ItemsWithCategoriesQueryResponseDTO();
        }
        return itemHelper.groupItemsByCategory(itemMapper.toDtoList(itemEntities), itemEntities.getFirst().getStore().getLocale());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean deleteItem(ItemRemoveRequestDTO itemRemoveRequestDTO) {
        ItemEntity itemEntity = fetchItemEntity(itemRemoveRequestDTO.getId(), itemRemoveRequestDTO.getStoreId());
        itemRepository.deleteById(itemEntity.getId());
        return Boolean.TRUE;
    }

    private ItemEntity fetchItemEntity(String itemId, String storeId) {
        return itemRepository.findByIdAndStoreId(itemId, storeId)
                .orElseThrow(() -> new ApiException(ExceptionErrorCode.ENTITY_NOT_FOUND.getCode(),
                        ExceptionErrorCode.ENTITY_NOT_FOUND.getMessage()));
    }

    private void validateUniqueForCreate(String name, String category, String storeId) {
        if (itemRepository.existsByNameIgnoreCaseAndCategoryAndStoreId(name, category, storeId)) {
            throw duplicateException();
        }
    }

    private void validateUniqueForUpdate(String name, String category, String storeId, String itemId) {
        if (itemRepository.existsByNameIgnoreCaseAndCategoryAndStoreIdAndIdNot(name, category, storeId, itemId)) {
            throw duplicateException();
        }
    }

    private ApiException duplicateException() {
        return new ApiException(ExceptionErrorCode.ITEM_NAME_ALREADY_EXISTS_PER_CATEGORY_AND_STORE.getCode(),
                ExceptionErrorCode.ITEM_NAME_ALREADY_EXISTS_PER_CATEGORY_AND_STORE.getMessage()
        );
    }

    public static Specification<ItemEntity> searchItemsByStoreId(String searchTerm, String storeId) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (searchTerm != null && !searchTerm.isBlank()) {
                String lowerCaseSearchTerm = searchTerm.toLowerCase(Locale.ROOT);
                Predicate namePredicate = cb.like(cb.lower(root.get("name")), lowerCaseSearchTerm + "%");
                predicates.add(namePredicate);
            }
            predicates.add(cb.equal(root.get("store").get("id"), storeId));
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
