package com.dccove.backend.dto.response;


import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;

@Getter
@Setter
@ToString(callSuper = true)
public class ItemQueryResponseDTO extends BaseResponseDTO {

    private String name;

    private String category;

    private BigDecimal price;

    private String currency;

    private String icon;
}
