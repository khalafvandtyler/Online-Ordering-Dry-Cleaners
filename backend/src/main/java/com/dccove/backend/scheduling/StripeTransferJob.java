package com.dccove.backend.scheduling;

import com.dccove.backend.entity.OrderEntity;
import com.dccove.backend.helper.OrderHelper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
@Slf4j
public class StripeTransferJob {

    private static final long TRANSFER_JOB_LOCK_ID = 2323793245L;

    private final PostgresAdvisoryLock advisoryLock;
    private final OrderHelper orderHelper;

    public StripeTransferJob(PostgresAdvisoryLock advisoryLock,
                             OrderHelper orderHelper) {
        this.advisoryLock = advisoryLock;
        this.orderHelper = orderHelper;
    }

    @Transactional
    public void execute() {
        boolean acquired = advisoryLock.tryLock(TRANSFER_JOB_LOCK_ID);
        if (!acquired) {
            // Another server is already running this job.
            log.info("Another server is already running the Stripe transfer job.");
            return;
        }
        List<OrderEntity> orderEntities = orderHelper.findOrdersWithIncompleteTransfers();
        for (OrderEntity orderEntity : orderEntities) {
            orderHelper.createStripeTransfer(orderEntity);
        }
    }
}