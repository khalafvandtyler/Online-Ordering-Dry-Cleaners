package com.dccove.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Entity
@Getter
@Setter
@Table(
        name = "dccove_backend_business_hour",
        indexes = {
                @Index(
                        name = "business_hour_id_store_id_index",
                        columnList = "id, store_id"
                ),
                @Index(
                        name = "business_hour_store_day_open_index",
                        columnList = "store_id, day_of_week, open_time"
                )
        }
)
public class BusinessHourEntity extends BaseEntity {

    @Column(name = "day_of_week")
    private String dayOfWeek;

    @Column(name = "open_time")
    private String openTime;

    @Column(name = "close_time")
    private String closeTime;

    @ManyToOne
    @JoinColumn(name = "store_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private StoreEntity store;
}

