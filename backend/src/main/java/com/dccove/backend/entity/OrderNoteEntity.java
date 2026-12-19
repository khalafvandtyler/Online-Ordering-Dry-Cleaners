package com.dccove.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(
        name = "dccove_backend_order_note",
        indexes = {
                @Index(
                        name = "order_note_id_order_id_index",
                        columnList = "id, order_id"
                ),
                @Index(
                        name = "order_note_order_id_created_time_index",
                        columnList = "order_id, created_time"
                )
        }
)
public class OrderNoteEntity extends BaseEntity {

    @Column(name= "note", length = 500, nullable = false)
    private String note;

    @Column(name= "operator_first_name")
    private String operatorFirstName;

    @Column(name= "operator_last_name")
    private String operatorLastName;

    @ManyToOne
    @JoinColumn(name = "order_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private OrderEntity order;

}
