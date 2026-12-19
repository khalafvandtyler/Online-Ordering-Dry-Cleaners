package com.dccove.backend.repository;

import com.dccove.backend.entity.OrderDiscountEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OrderDiscountRepository extends JpaRepository<OrderDiscountEntity, String>  {

}
