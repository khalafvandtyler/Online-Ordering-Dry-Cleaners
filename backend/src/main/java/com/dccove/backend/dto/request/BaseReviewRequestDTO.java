package com.dccove.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(callSuper = true)
public class BaseReviewRequestDTO {

    @NotBlank(message = "Review session id is required")
    private String reviewSessionId;

    @NotBlank(message = "DCCove Store Name is required")
    private String dccoveStoreName;

    @Size(max = 500, message = "Comment can't be greater than 500 characters")
    private String comment;

}
