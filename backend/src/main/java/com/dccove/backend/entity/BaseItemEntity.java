package com.dccove.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.MappedSuperclass;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;

@Getter
@Setter
@MappedSuperclass
public class BaseItemEntity extends BaseEntity {

    @Column(name = "name")
    private String name;

    @Column(name = "category")
    private String category;

    @Column(name = "price")
    private BigDecimal price;

    @Column(name = "currency")
    private String currency;

    /**
     * Sales Channel (e.g. ONLINE)
     * We’ve added this field to support future sales channels (including in-store); for now, it applies to online sales only
     */
    @Column(name = "sales_channel")
    private String salesChannel;

    @Column(name = "icon")
    private String icon;

}
