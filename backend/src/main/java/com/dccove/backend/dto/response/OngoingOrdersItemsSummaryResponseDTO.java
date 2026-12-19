package com.dccove.backend.dto.response;

import lombok.*;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@ToString
public class OngoingOrdersItemsSummaryResponseDTO {

    private Long dryCleaningItemsCount;

    private Long washAndFoldItemsCount;

    private Long houseHoldItemsCount;

    private Long ironingItemsCount;

    private Long alterationsItemsCount;

    private Long othersItemsCount;

}
