package com.dccove.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@Table(name = "dccove_backend_delivery",
        indexes = {
                @Index(
                        name = "delivery_id_order_id_index",
                        columnList = "id, order_id"
                )
        }
)
public class DeliveryEntity extends BaseEntity {

    /**
     * Delivery Type (PICKUP or DELIVERY)
     */
    @Column(name = "type")
    private String type;

    @Column(name = "quote_id")
    private String quoteId;

    @Column(name = "quote_expiry_date_time", columnDefinition = "TIMESTAMP(3)")
    private LocalDateTime quoteExpiryDateTime;

    @Column(name = "quote_cost")
    private BigDecimal quoteCost;

    @Column(name = "quote_provider_name")
    private String quoteProviderName;

    @Column(name = "provider_name")
    private String providerName;

    @Column(name = "provider_delivery_id")
    private String providerDeliveryId;

    @Column(name = "tracking_url", length = 5000)
    private String trackingUrl;

    @Column(name = "scheduled_date_time", columnDefinition = "TIMESTAMP(3)")
    private LocalDateTime scheduledDateTime;

    @Column(name = "package_count")
    private Long packageCount;

    @Column(name = "package_size")
    private String packageSize;

    @ManyToOne
    @JoinColumn(name = "order_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private OrderEntity order;

}
