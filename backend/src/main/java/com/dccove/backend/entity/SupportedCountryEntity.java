package com.dccove.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Entity
@Getter
@Setter
@Table(name = "dccove_backend_supported_country",
        uniqueConstraints = {@UniqueConstraint(name = "unique_index_name", columnNames = "name")}
)
public class SupportedCountryEntity extends BaseEntity {

    @Column(name = "name")
    private String name;

    @Column(name = "country_code")
    private String countryCode;

    @Column(name = "region_code")
    private String regionCode;

    @Column(name = "currency")
    private String currency;

    @Column(name = "phone_code")
    private String phoneCode;
}
