package com.dccove.backend.util;

import com.dccove.backend.config.MailgunProperties;
import com.mailgun.api.v3.MailgunMessagesApi;
import com.mailgun.model.message.Message;
import com.mailgun.model.message.MessageResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import software.amazon.awssdk.services.ses.model.SendEmailResponse;
import software.amazon.awssdk.services.ses.model.SesException;

@Component
@Slf4j
public class MailgunEmailUtil {

    private final MailgunMessagesApi mailgunMessagesApi;
    private final MailgunProperties mailgunProperties;

    public MailgunEmailUtil(MailgunMessagesApi mailgunMessagesApi, MailgunProperties mailgunProperties) {
        this.mailgunMessagesApi = mailgunMessagesApi;
        this.mailgunProperties = mailgunProperties;
    }

    public void sendEmail(String to, String from, String subject, String body) {
        Message message = Message.builder()
                .from(from)
                .to(to)
                .subject(subject)
                .html(body)
                .build();
        try {
            MessageResponse response = mailgunMessagesApi.sendMessage(mailgunProperties.getDomain(), message);
        } catch (Exception exception) {
            log.error("Failed to send email using Mailgun: {}", exception.getMessage(), exception);
        }
    }
}
