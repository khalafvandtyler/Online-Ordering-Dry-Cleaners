package com.dccove.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.util.ArrayList;
import java.util.List;

/**
 * Database index:
 * CREATE UNIQUE INDEX operator_email_lower_unique_index
 *     ON dccove_backend_operator (LOWER(email));
 *
 * This index enforces case-insensitive uniqueness for operator email addresses.
 */
@Entity
@Getter
@Setter
@Table(
        name = "dccove_backend_operator",
        indexes = {
                @Index(
                        name = "operator_id_store_id_index",
                        columnList = "id, store_id"
                )
        }
)
public class OperatorEntity extends BaseEntity {

    @Column(name = "first_name")
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    @Column(name = "email")
    private String email;

    @Column(name = "phone")
    private String phone;

    @Column(name = "role")
    private String role;

    @Column(name = "password", length = 5000)
    private String password;

    @Column(name = "locale")
    private String locale;

    @OneToMany(mappedBy = "operator", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<SessionEntity> sessions = new ArrayList<>();

    @OneToMany(mappedBy = "operator", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ForgotPasswordSessionEntity> forgotPasswordSessionEntities = new ArrayList<>();

    @OneToOne(mappedBy = "operator", cascade = CascadeType.ALL, orphanRemoval = true)
    private OperatorSetPasswordSessionEntity operatorSetPasswordSession;

    @ManyToOne
    @JoinColumn(name = "store_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private StoreEntity store;
}
