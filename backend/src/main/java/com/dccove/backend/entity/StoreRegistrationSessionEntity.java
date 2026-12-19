package com.dccove.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@Table(name = "dccove_backend_store_registration_session")
public class StoreRegistrationSessionEntity extends BaseSessionEntity {

    @Column(name = "locale")
    private String locale;

    @Column(name = "store_name")
    private String storeName;

    @Column(name = "email")
    private String email;

    // This should never be exposed to the frontend
    @Column(name = "verification_code")
    private String verificationCode;

    @Column(name = "attempt_count")
    private Long attemptCount = 0L;

    @Column(name = "is_verification_passed")
    private Boolean isVerificationPassed;

    @Column(name = "is_registration_completed")
    private Boolean isRegistrationCompleted;

    @Embedded
    private AddressEntity address;

}
