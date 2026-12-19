package com.dccove.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(
        name = "dccove_backend_order_item",
        indexes = {
                @Index(
                        name = "order_item_id_order_id_index",
                        columnList = "id, order_id"
                )
        }
)
public class OrderItemEntity extends BaseItemEntity {

    @Column(name = "item_id")
    private String itemId;

    @Column(name = "quantity")
    private Long quantity;

    @ManyToOne
    @JoinColumn(name = "order_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private OrderEntity order;

}
