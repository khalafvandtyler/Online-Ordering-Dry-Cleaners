package com.dccove.backend.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class BasePaginationRequestDTO extends BaseSearchStoreRequestDTO {

    @NotNull(message = "Page number cannot be null")
    @Min(1)
    private Integer pageNumber;

    @NotNull(message = "Page size cannot be null")
    @Min(1)
    @Max(50)
    private Integer pageSize;
}
