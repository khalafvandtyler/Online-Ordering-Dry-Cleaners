package com.dccove.backend.dto.request;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class OperatorModifyRequestDTO extends BaseOperatorRequestDTO {

    private String role;

    private String email;

    private String phone;

}
