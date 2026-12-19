package com.dccove.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@Table(
        name = "dccove_backend_review",
        indexes = {
                @Index(
                        name = "review_id_store_id_index",
                        columnList = "id, store_id"
                )
        }
)
public class ReviewEntity extends BaseSessionEntity {

    // This identifier must differ from the review ID to prevent fake reviews.
    // It shouldn't be exposed to frontend when querying.
    @Column(name = "review_session_id", unique = true)
    private String reviewSessionId;

    @Column(name = "rating")
    private Integer rating;

    @Column(name = "comment", length = 500)
    private String comment;

    @OneToOne
    @JoinColumn(name = "order_id", unique = true, foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private OrderEntity order;

    @ManyToOne
    @JoinColumn(name = "store_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private StoreEntity store;

}
