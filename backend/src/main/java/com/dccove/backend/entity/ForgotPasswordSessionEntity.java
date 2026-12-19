package com.dccove.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Entity
@Getter
@Setter
@Table(name = "dccove_backend_forgot_password_session")
public class ForgotPasswordSessionEntity extends BaseSessionEntity {

    @Column(name = "is_used")
    private Boolean isUsed;

    @ManyToOne
    @JoinColumn(name = "operator_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private OperatorEntity operator;

}
