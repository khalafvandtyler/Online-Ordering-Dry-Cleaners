package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class StoreModifyRegisterCompletionRequestDTO extends BaseRequestDTO {

    @NotNull(message = "address is required")
    private BaseAddressRequestDTO address;

    @NotBlank(message = "phone is required")
    private String phone;

    @NotBlank(message = "Time zone is required")
    private String timeZone;

    @NotBlank(message = "Locale is required")
    private String locale;

}
