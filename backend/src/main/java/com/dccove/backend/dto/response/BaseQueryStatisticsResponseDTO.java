package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class BaseQueryStatisticsResponseDTO {

    private Integer year;

    private Integer month;

    private Integer day;

    private Long total;

    public BaseQueryStatisticsResponseDTO(Integer year, Integer month, Integer day, Long total) {
        this.year = year;
        this.month = month;
        this.day = day;
        this.total = total;
    }

    public BaseQueryStatisticsResponseDTO(Integer year, Integer month, Long total) {
        this.year = year;
        this.month = month;
        this.total = total;
    }

    public BaseQueryStatisticsResponseDTO(Integer year, Long total) {
        this.year = year;
        this.total = total;
    }
}
