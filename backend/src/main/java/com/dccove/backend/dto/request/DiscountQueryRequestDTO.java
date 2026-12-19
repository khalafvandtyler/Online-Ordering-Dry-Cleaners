package com.dccove.backend.dto.request;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class DiscountQueryRequestDTO extends BaseSearchStoreRequestDTO {

    private String type;

    private String status;

    private String usageLimit;

}
