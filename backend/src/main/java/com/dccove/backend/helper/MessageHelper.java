package com.dccove.backend.helper;

import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.entity.PlatformMessageTemplateEntity;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.repository.PlatformMessageTemplateRepository;
import com.dccove.backend.util.MailgunEmailUtil;
import com.dccove.backend.util.SesEmailUtil;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;

import static com.dccove.backend.constant.AppConstants.IO_BOUND_ASYNC_EXECUTOR;

@Component
public class MessageHelper {

    @Value("${dccove.application.default.sender.email.address:noreply@dccove.com}")
    private String dccoveDefaultSenderEmailAddress;

    private final PlatformMessageTemplateRepository platformMessageTemplateRepository;
    private final TemplateEngine templateEngine;
    private final SesEmailUtil sesEmailUtil;
    private final MailgunEmailUtil mailgunEmailUtil;
    private final ExecutorService ioBoundExecutorService;

    public MessageHelper(PlatformMessageTemplateRepository platformMessageTemplateRepository,
                         @Qualifier("messageTemplateEngine") TemplateEngine templateEngine,
                         SesEmailUtil sesEmailUtil,
                         MailgunEmailUtil mailgunEmailUtil,
                         @Qualifier(IO_BOUND_ASYNC_EXECUTOR) ExecutorService ioBoundExecutorService) {
        this.platformMessageTemplateRepository = platformMessageTemplateRepository;
        this.templateEngine = templateEngine;
        this.sesEmailUtil = sesEmailUtil;
        this.mailgunEmailUtil = mailgunEmailUtil;
        this.ioBoundExecutorService = ioBoundExecutorService;
    }

    public void processAndSendEmail(String messageTemplateName, String locale, Context thymeLeafContext,
                                                       String recipientEmailAddress, String senderEmailAddress) {
        CompletableFuture.runAsync(() -> {

            String fromEmailAddress = (senderEmailAddress == null || senderEmailAddress.isBlank())
                    ? dccoveDefaultSenderEmailAddress
                    : senderEmailAddress;
            PlatformMessageTemplateEntity platformMessageTemplateEntity = platformMessageTemplateRepository
                    .findByNameAndLocale(messageTemplateName, locale)
                    .orElseThrow(() -> new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                            ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() +
                                    " Message template not found for name: " + messageTemplateName + " and locale: " + locale));

            String body = templateEngine.process(platformMessageTemplateEntity.getBody(), thymeLeafContext);
            //sesEmailUtil.sendEmail(recipientEmailAddress, fromEmailAddress, platformMessageTemplateEntity.getSubject(), body);
            mailgunEmailUtil.sendEmail(recipientEmailAddress, fromEmailAddress, platformMessageTemplateEntity.getSubject(), body);

        }, ioBoundExecutorService);
    }
}
