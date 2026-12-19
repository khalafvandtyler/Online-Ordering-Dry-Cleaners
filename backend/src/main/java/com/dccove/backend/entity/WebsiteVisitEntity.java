package com.dccove.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Entity
@Getter
@Setter
@Table(name = "dccove_backend_website_visit",
        indexes = {@Index(name = "store_id_visitor_ip_address_created_time_index", columnList = "store_id, visitor_ip_address, created_time")})
public class WebsiteVisitEntity extends BaseEntity {

    @Column(name = "visitor_ip_address")
    private String visitorIpAddress;

    @ManyToOne
    @JoinColumn(name = "store_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private StoreEntity store;

}
