package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class CustomerQueryResponseDTO extends BaseResponseDTO {

    private String firstName;

    private String lastName;

    private AddressQueryResponseDTO address;

    private String phone;

    private String email;
}
