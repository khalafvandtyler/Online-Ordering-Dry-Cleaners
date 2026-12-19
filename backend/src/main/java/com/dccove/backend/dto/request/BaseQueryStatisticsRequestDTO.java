package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.time.LocalDateTime;

@Getter
@Setter
@ToString(callSuper = true)
public class BaseQueryStatisticsRequestDTO extends BaseRequestDTO {

    @NotNull(message = "Start time is required")
    private LocalDateTime start;

    @NotNull(message = "End time is required")
    private LocalDateTime end;

    @NotBlank(message = "Group by is required (YEAR, MONTH, DAY)")
    private String groupBy;
}
