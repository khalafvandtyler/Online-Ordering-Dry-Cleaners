package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;

@Getter
@Setter
@ToString
public class OrderQueryIncomeResponseDTO {

    private Integer year;

    private Integer month;

    private Integer day;

    private BigDecimal total;

    public OrderQueryIncomeResponseDTO(Integer year, Integer month, Integer day, BigDecimal total) {
        this.year = year;
        this.month = month;
        this.day = day;
        this.total = total;
    }

    public OrderQueryIncomeResponseDTO(Integer year, Integer month, BigDecimal total) {
        this.year = year;
        this.month = month;
        this.total = total;
    }

    public OrderQueryIncomeResponseDTO(Integer year, BigDecimal total) {
        this.year = year;
        this.total = total;
    }
}