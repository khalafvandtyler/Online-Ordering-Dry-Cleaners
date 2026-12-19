package com.dccove.backend.helper;

import com.dccove.backend.entity.StoreEntity;
import com.dccove.backend.entity.WebsiteVisitEntity;
import com.dccove.backend.repository.WebsiteVisitRepository;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;

import static com.dccove.backend.constant.AppConstants.IO_BOUND_ASYNC_EXECUTOR;

@Component
public class WebsiteVisitHelper {

    private final WebsiteVisitRepository websiteVisitRepository;

    public WebsiteVisitHelper(WebsiteVisitRepository websiteVisitRepository) {
        this.websiteVisitRepository = websiteVisitRepository;
    }

    @Async(IO_BOUND_ASYNC_EXECUTOR)
    @Transactional
    public void saveWebsiteVisitAsync(StoreEntity storeEntity, String clientIpAddress) {
        boolean recordExists = websiteVisitRepository.existsByVisitorIpAddressAndStoreIdAndCreatedTimeAfter(clientIpAddress,
                storeEntity.getId(), LocalDateTime.now(ZoneOffset.UTC).minusMinutes(30));
        if (recordExists) {
            return;
        }
        WebsiteVisitEntity entity = new WebsiteVisitEntity();
        entity.setVisitorIpAddress(clientIpAddress);
        entity.setStore(storeEntity);
        websiteVisitRepository.save(entity);
    }
}
