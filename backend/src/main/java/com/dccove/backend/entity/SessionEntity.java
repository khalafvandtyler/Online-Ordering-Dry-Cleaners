package com.dccove.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Entity
@Getter
@Setter
@Table(name = "dccove_backend_session")
public class SessionEntity extends BaseSessionEntity {

    @ManyToOne
    @JoinColumn(name = "operator_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private OperatorEntity operator;

}
