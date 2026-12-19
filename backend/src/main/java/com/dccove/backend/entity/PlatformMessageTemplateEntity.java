package com.dccove.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(
        name = "dccove_backend_platform_message_template",
        uniqueConstraints = @UniqueConstraint(name = "unique_name_locale", columnNames = {"name", "locale"})
)
public class PlatformMessageTemplateEntity extends BaseEntity {

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "locale", nullable = false)
    private String locale;

    @Column(name = "subject", nullable = false)
    private String subject;

    @Column(name = "body", length = 8000, nullable = false)
    private String body;

}
