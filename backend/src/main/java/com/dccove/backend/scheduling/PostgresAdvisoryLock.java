package com.dccove.backend.scheduling;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Component;

@Component
public class PostgresAdvisoryLock {

    private final EntityManager entityManager;

    public PostgresAdvisoryLock(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    public boolean tryLock(long lockId) {
        return (Boolean) entityManager
                .createNativeQuery("""
                    SELECT pg_try_advisory_xact_lock(:lockId)
                    """)
                .setParameter("lockId", lockId)
                .getSingleResult();
    }
}
