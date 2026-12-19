package com.dccove.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

/*
 * Database index:
 * item_elements_unique_active_index
 *
 * UNIQUE (store_id, category, LOWER(name))
 * WHERE is_deleted = FALSE
 */
@Entity
@Getter
@Setter
@Table(name = "dccove_backend_item",
        indexes = {
                @Index(
                        name = "item_id_store_id_index",
                        columnList = "id, store_id"
                )
        }
)
public class ItemEntity extends BaseItemEntity {

    @ManyToOne
    @JoinColumn(name = "store_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private StoreEntity store;

}
