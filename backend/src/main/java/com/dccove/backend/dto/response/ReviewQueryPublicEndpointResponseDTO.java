package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class ReviewQueryPublicEndpointResponseDTO extends BaseResponseDTO {

    private Integer rating;

    private String comment;

    private BaseStoreQueryResponseDTO store;
}
