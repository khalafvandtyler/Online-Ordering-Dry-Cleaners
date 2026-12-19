package com.dccove.backend.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.time.LocalDateTime;

@Getter
@Setter
@ToString(callSuper = true)
public class OrderNoteQueryResponseDTO extends BaseResponseDTO {

    private String note;

    private String operatorFirstName;

    private String operatorLastName;

    private LocalDateTime createdTime;

}
