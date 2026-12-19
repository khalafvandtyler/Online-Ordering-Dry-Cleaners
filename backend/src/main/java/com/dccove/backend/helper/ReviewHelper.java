package com.dccove.backend.helper;

import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.constant.LocaleEnum;
import com.dccove.backend.entity.OrderEntity;
import com.dccove.backend.entity.ReviewEntity;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.thymeleaf.context.Context;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.UUID;

import static com.dccove.backend.constant.AppConstants.IO_BOUND_ASYNC_EXECUTOR;
import static com.dccove.backend.constant.PlatformMessageTemplateEnum.ORDER_REVIEW;

@Component
public class ReviewHelper {

    @Value("${dccove.application.url:https://www.dccove.com}")
    private String dccoveApplicationUrl;

    private final ReviewRepository reviewRepository;
    private final MessageHelper messageHelper;

    public ReviewHelper(ReviewRepository reviewRepository,
                        MessageHelper messageHelper) {
        this.reviewRepository = reviewRepository;
        this.messageHelper = messageHelper;
    }

    public void createReviewSessionAndSendEmail(OrderEntity orderEntity) {
        ReviewEntity reviewEntity = reviewRepository.findByOrderIdAndStoreId(orderEntity.getId(),
                orderEntity.getStore().getId()).orElseThrow(() ->
                new ApiException(ExceptionErrorCode.ENTITY_NOT_FOUND.getCode(),
                ExceptionErrorCode.ENTITY_NOT_FOUND.getMessage() + " - Review Not Found - Order ID: " + orderEntity.getId())
        );
        if (reviewEntity.getReviewSessionId() == null) {
            reviewEntity.setReviewSessionId(UUID.randomUUID().toString());
            reviewEntity.setExpiry(LocalDateTime.now(ZoneOffset.UTC).plusDays(30));
            ReviewEntity savedReviewEntity = reviewRepository.saveAndFlush(reviewEntity);
            sendOrderReviewEmail(orderEntity, savedReviewEntity.getReviewSessionId());
        }
    }

    private void sendOrderReviewEmail(OrderEntity orderEntity, String reviewSessionId) {
        Context context = new Context();
        context.setVariable("firstName", orderEntity.getCustomer().getFirstName());
        context.setVariable("storeName", orderEntity.getStore().getName());
        context.setVariable("reviewLink", dccoveApplicationUrl + "/store/"
                + orderEntity.getStore().getDccoveStoreName() + "/order-review/" + reviewSessionId);
        messageHelper.processAndSendEmail(ORDER_REVIEW.name(), orderEntity.getStore().getLocale(),
                context, orderEntity.getCustomer().getEmail(), null);
    }
}
