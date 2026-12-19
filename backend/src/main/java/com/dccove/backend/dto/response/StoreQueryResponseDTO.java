package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.util.List;

@Getter
@Setter
@ToString(callSuper = true)
public class StoreQueryResponseDTO extends BaseStoreQueryResponseDTO {

    private String description;

    private String regionCode;

    private String countryCode;

    private String dccoveStoreName;

    private String currency;

    private List<StoreBusinessHourQueryResponseDTO> businessHours;

    private Boolean isAcceptingOrder;

    private Boolean isVerified;

    private ItemsWithCategoriesQueryResponseDTO items;

}
