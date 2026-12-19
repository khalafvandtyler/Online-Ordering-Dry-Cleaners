package com.dccove.backend.repository;

import com.dccove.backend.entity.OrderNoteEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OrderNoteRepository extends JpaRepository<OrderNoteEntity, String> {
}
