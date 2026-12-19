package com.dccove.backend.dto.client.uber;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class UberManifestItem {

    @JsonProperty("name")
    private String name;

    @JsonProperty("quantity")
    private Long quantity;

    @JsonProperty("size")
    private String size;
}
