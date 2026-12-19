package com.dccove.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(
        name = "dccove_backend_discount",
        indexes = {
                @Index(
                        name = "discount_id_store_id_index",
                        columnList = "id, store_id"
                )
        },
        uniqueConstraints = @UniqueConstraint(
                name = "unique_store_id_discount_code",
                columnNames = {"store_id", "code"}
        )
)
public class DiscountEntity extends BaseDiscountEntity {

    @Column(name = "is_used")
    private Boolean isUsed = false;

    @ManyToOne
    @JoinColumn(name = "store_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private StoreEntity store;

}
