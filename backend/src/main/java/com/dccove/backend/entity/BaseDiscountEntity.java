package com.dccove.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.MappedSuperclass;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@MappedSuperclass
public class BaseDiscountEntity extends BaseEntity {

    @Column(name = "code", updatable = false)
    private String code;

    /**
     * Discount Type (e.g. FIXED or PERCENTAGE)
     */
    @Column(name = "type")
    private String type;

    @Column(name = "amount")
    private BigDecimal amount;

    /**
     * Usage Limit (e.g. ONCE or UNLIMITED)
     */
    @Column(name = "usage_limit")
    private String usageLimit;

    /**
     * Sales Channel (e.g. ONLINE)
     * We’ve added this field to support future sales channels (including in-store); for now, it applies to online sales only
     */
    @Column(name = "sales_channel")
    private String salesChannel;

    @Column(name = "start_date", columnDefinition = "TIMESTAMP(3)")
    private LocalDateTime startDate;

    @Column(name = "end_date", columnDefinition = "TIMESTAMP(3)")
    private LocalDateTime endDate;

}
