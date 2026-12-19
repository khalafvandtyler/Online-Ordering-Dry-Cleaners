package com.dccove.backend.dto.request;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class OrderItemAddRequestDTO {

    private String itemId;

    private Long quantity;

}
