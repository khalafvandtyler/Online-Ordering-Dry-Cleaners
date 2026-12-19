package com.dccove.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
@Table(name = "dccove_backend_store",
        uniqueConstraints = {@UniqueConstraint(name = "unique_index_dccove_store_name", columnNames = "dccove_store_name")}
)
public class StoreEntity extends BaseEntity {

    @Column(name = "name")
    private String name;

    @Column(name = "description", length = 1000)
    private String description;

    @Column(name = "dccove_store_name")
    private String dccoveStoreName;

    @Embedded
    private AddressEntity address;

    @Column(name = "phone")
    private String phone;

    @Column(name = "email")
    private String email;

    @Column(name = "time_zone")
    private String timeZone;

    @Column(name = "currency")
    private String currency;

    @Column(name = "locale")
    private String locale;

    @Column(name = "is_accepting_order")
    private Boolean isAcceptingOrder;

    @Column(name = "is_verified")
    private Boolean isVerified = Boolean.FALSE;

    @Column(name = "is_onboarding_completed")
    private Boolean isOnboardingCompleted = Boolean.FALSE;

    @Column(name = "stripe_connected_account_id")
    private String stripeConnectedAccountId;

    @Column(name = "theme_id")
    private String themeId;

    @Column(name = "theme_primary_color")
    private String themePrimaryColor;

    @Column(name = "theme_font_family")
    private String themeFontFamily;

    @Column(name = "tax_rate")
    private BigDecimal taxRate;

    @OneToMany(mappedBy = "store", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("dayOfWeek ASC, openTime ASC")
    private List<BusinessHourEntity> businessHours = new ArrayList<>();

    @OneToMany(mappedBy = "store", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderEntity> orders = new ArrayList<>();

    @OneToMany(mappedBy = "store", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ItemEntity> items = new ArrayList<>();

    @OneToMany(mappedBy = "store", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OperatorEntity> operators = new ArrayList<>();

    @OneToMany(mappedBy = "store", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<DiscountEntity> discounts = new ArrayList<>();

    @OneToMany(mappedBy = "store", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CustomerEntity> customers = new ArrayList<>();

    @OneToMany(mappedBy = "store", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ReviewEntity> reviews = new ArrayList<>();

    @OneToMany(mappedBy = "store", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<WebsiteVisitEntity> websiteVisits = new ArrayList<>();

    @OneToOne(mappedBy = "store", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private StoreOrderCounterEntity orderCounter;

}
