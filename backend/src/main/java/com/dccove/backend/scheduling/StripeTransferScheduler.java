package com.dccove.backend.scheduling;

import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class StripeTransferScheduler {

    private final StripeTransferJob stripeTransferJob;

    public StripeTransferScheduler(StripeTransferJob stripeTransferJob) {
        this.stripeTransferJob = stripeTransferJob;
    }

    @Scheduled(cron = "0 0 23 * * *", zone = "America/Vancouver")
    public void run() {
        log.info("Running Stripe transfer scheduler");
        stripeTransferJob.execute();
        log.info("Finished Stripe transfer scheduler");
    }
}