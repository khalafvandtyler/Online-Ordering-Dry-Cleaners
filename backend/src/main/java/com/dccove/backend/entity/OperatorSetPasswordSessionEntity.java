package com.dccove.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@Table(name = "dccove_backend_operator_set_password_session")
public class OperatorSetPasswordSessionEntity extends BaseSessionEntity {

    @Column(name = "is_used")
    private Boolean isUsed;

    @OneToOne
    @JoinColumn(name = "operator_id", unique = true, foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private OperatorEntity operator;

}
