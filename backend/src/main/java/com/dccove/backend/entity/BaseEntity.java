package com.dccove.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.SoftDelete;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.UUID;

@Getter
@Setter
@MappedSuperclass
@SoftDelete(columnName = "is_deleted")
@EntityListeners(AuditingEntityListener.class)
public class BaseEntity {

    @Id
    @Column(name = "id", updatable = false, nullable = false, length = 36)
    private String id;

    @CreatedBy
    @Column(name = "creator_id", updatable = false)
    private String creatorId;

    @LastModifiedBy
    @Column(name = "updater_id")
    private String updaterId;

    @Column(name = "created_time", nullable = false, updatable = false, columnDefinition = "TIMESTAMP(3)")
    private LocalDateTime createdTime;

    @Column(name = "updated_time", columnDefinition = "TIMESTAMP(3)")
    private LocalDateTime updatedTime;

    @Column(name = "is_deleted", insertable = false, updatable = false)
    private Boolean isDeleted = Boolean.FALSE;

    @Column(name = "data_version", nullable = false, updatable = false)
    private String dataVersion = "v1";

    @PrePersist
    public void prePersist() {
        if (id == null) {
            this.id = UUID.randomUUID().toString();
        }
        LocalDateTime nowUtc = LocalDateTime.now(ZoneOffset.UTC);
        if (createdTime == null) {
            createdTime = nowUtc;
        }
        updatedTime = nowUtc;
    }

    @PreUpdate
    public void preUpdate() {
        updatedTime = LocalDateTime.now(ZoneOffset.UTC);
    }

}
