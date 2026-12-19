package com.dccove.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.time.LocalDateTime;

@Getter
@Setter
@MappedSuperclass
public class BaseSessionEntity extends BaseEntity {

    @Column(name = "expiry", columnDefinition = "TIMESTAMP(3)")
    private LocalDateTime expiry;

}
