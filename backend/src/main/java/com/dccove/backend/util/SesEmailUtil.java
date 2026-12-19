package com.dccove.backend.util;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import software.amazon.awssdk.services.ses.SesClient;
import software.amazon.awssdk.services.ses.model.*;

@Component
@Slf4j
public class SesEmailUtil {

    private final SesClient sesClient;

    public SesEmailUtil(SesClient sesClient) {
        this.sesClient = sesClient;
    }

    public void sendEmail(String to, String from, String subject, String body) {
        Destination destination = Destination.builder().toAddresses(to).build();
        Content subjectContent = Content.builder().data(subject).build();
        Content bodyContent = Content.builder().data(body).build();
        Body messageBody = Body.builder().html(bodyContent).build();
        Message message = Message.builder().subject(subjectContent).body(messageBody).build();
        SendEmailRequest request = SendEmailRequest.builder().destination(destination).message(message).source(from).build();
        try {
            SendEmailResponse response = sesClient.sendEmail(request);
        } catch (SesException e) {
            log.error("Failed to send email using SES: {}", e.awsErrorDetails().errorMessage());
        }
    }
}
