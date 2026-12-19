package com.dccove.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Entity
@Getter
@Setter
@Table(name = "dccove_backend_store_order_counter")
public class StoreOrderCounterEntity extends BaseEntity {

    @Column(name = "next_order_number")
    private Long nextOrderNumber = 1000L;

    @OneToOne
    @JoinColumn(name = "store_id", unique = true, foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private StoreEntity store;

}