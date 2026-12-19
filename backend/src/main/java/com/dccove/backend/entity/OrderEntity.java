package com.dccove.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
@Table(
        name = "dccove_backend_order",
        indexes = {
                @Index(
                        name = "order_id_store_id_index",
                        columnList = "id, store_id"
                )
        },
        uniqueConstraints = @UniqueConstraint(name = "unique_store_id_order_number", columnNames = {"store_id", "order_number"})
)
public class OrderEntity extends BaseEntity {

    @Column(name = "order_number")
    private String orderNumber;

    @Column(name = "total_price")
    private BigDecimal totalPrice;

    @Column(name = "store_payout")
    private BigDecimal storePayout;

    @Column(name = "tax")
    private BigDecimal tax;

    @Column(name = "currency")
    private String currency;

    /**
     * Sales Channel (e.g. ONLINE)
     * We’ve added this field to support future sales channels (including in-store); for now, it applies to online sales only
     */
    @Column(name = "sales_channel")
    private String salesChannel;

    /**
     * Order Status
     */
    @Column(name = "status")
    private String status;

    @Column(name = "transfer_id")
    private String transferId;

    @Column(name = "transfer_initiated_at", columnDefinition = "TIMESTAMP(3)")
    private LocalDateTime transferInitiatedAt;

    @Column(name = "delivered_to_store", columnDefinition = "TIMESTAMP(3)")
    private LocalDateTime deliveredToStore;

    @Column(name = "completed_at_store", columnDefinition = "TIMESTAMP(3)")
    private LocalDateTime completedAtStore;

    @Column(name = "cancelled_by_operator")
    private String cancelledByOperator;

    @Column(name = "note_from_customer", length = 500)
    private String noteFromCustomer;

    @ManyToOne
    @JoinColumn(name = "customer_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private CustomerEntity customer;

    @ManyToOne
    @JoinColumn(name = "store_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private StoreEntity store;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItemEntity> orderItems = new ArrayList<>();

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderDiscountEntity> orderDiscounts = new ArrayList<>();

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PaymentEntity> payments = new ArrayList<>();

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<DeliveryEntity> deliveries = new ArrayList<>();

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("createdTime ASC")
    private List<OrderNoteEntity> notes = new ArrayList<>();

    @OneToOne(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private ReviewEntity review;

}
