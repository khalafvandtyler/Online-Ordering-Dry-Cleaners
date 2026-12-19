package com.dccove.backend.dto.request;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class BaseSearchStoreRequestDTO extends BaseRequestDTO {

    private String searchTerm;
}
