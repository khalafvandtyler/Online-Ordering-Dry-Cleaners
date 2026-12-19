package com.dccove.backend.handler;

import lombok.Getter;
import lombok.Setter;
import org.springframework.stereotype.Component;
import org.springframework.web.context.annotation.RequestScope;

@Component
@RequestScope
@Getter
@Setter
public class RequestContext {

    private String storeId;

    private String operatorId;

    private String operatorRole;

    private String clientIpAddress;

}
