package com.dccove.backend.dto.request;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class ProfileModifyRequestDTO extends BaseRequestDTO {

    private String email;

    private String locale;

    private String phone;

}
