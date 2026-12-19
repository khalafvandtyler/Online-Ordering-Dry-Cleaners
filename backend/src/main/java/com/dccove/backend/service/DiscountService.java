package com.dccove.backend.service;

import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.DiscountQueryResponseDTO;
import com.dccove.backend.entity.DiscountEntity;

import java.util.List;

public interface DiscountService {

    String addDiscount(DiscountAddRequestDTO discountAddRequestDTO);

    String editDiscount(DiscountModifyRequestDTO discountModifyRequestDTO);

    List<DiscountQueryResponseDTO> queryOrSearchDiscounts(DiscountQueryRequestDTO discountQueryRequestDTO);

    Boolean deleteDiscount(BaseDiscountRequestDTO baseDiscountRequestDTO);

    DiscountQueryResponseDTO queryOnlineDiscountByCode(DiscountQueryByCodeRequestDTO discountQueryByCodeRequestDTO);

}
