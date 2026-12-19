package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;

@Getter
@Setter
@ToString(callSuper = true)
public class OrderDiscountQueryResponseDTO extends BaseResponseDTO {

    private BigDecimal discountTotal;

}
