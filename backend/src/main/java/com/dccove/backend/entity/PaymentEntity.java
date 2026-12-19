package com.dccove.backend.entity;

import com.dccove.backend.constant.PaymentProviderEnum;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Getter
@Setter
@Table(
        name = "dccove_backend_payment",
        indexes = {
                @Index(
                        name = "payment_id_index",
                        columnList = "payment_id"
                ),
                @Index(
                        name = "payment_primary_id_order_id_index",
                        columnList = "id, order_id"
                )
        }
)
public class PaymentEntity extends BaseEntity {

    @Column(name = "provider_name")
    private String providerName;

    // Stripe Payment Intent ID
    @Column(name = "payment_id")
    private String paymentId;

    @Column(name = "amount")
    private BigDecimal amount;

    @Column(name = "status")
    private String status;

    @Column(name = "payment_reason")
    private String paymentReason;

    @ManyToOne
    @JoinColumn(name = "order_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private OrderEntity order;

}
