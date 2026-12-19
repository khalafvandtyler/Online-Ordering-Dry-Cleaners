package com.dccove.backend.dto.request;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.util.List;

@Getter
@Setter
@ToString(callSuper = true)
public class OrderQueryRequestDTO extends BasePaginationRequestDTO {

    private List<String> statuses;

    private String category;

}
