package com.dccove.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Getter
@Setter
@Table(
        name = "dccove_backend_order_discount",
        indexes = {
                @Index(
                        name = "order_discount_id_order_id_index",
                        columnList = "id, order_id"
                )
        }
)
public class OrderDiscountEntity extends BaseDiscountEntity {

    @Column(name = "discount_id")
    private String discountId;

    @Column(name = "discount_total")
    private BigDecimal discountTotal;

    @ManyToOne
    @JoinColumn(name = "order_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private OrderEntity order;
}
