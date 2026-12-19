package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class OperatorQueryResponseDTO extends BaseResponseDTO {

    private String firstName;

    private String lastName;

    private String email;

    private String phone;

    private String role;

    private String locale;

}
