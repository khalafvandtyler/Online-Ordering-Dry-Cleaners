package com.dccove.backend.dto.client.uber;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@JsonPropertyOrder({
        "street_address",
        "city",
        "state",
        "zip_code",
        "country"
})
@Data @NoArgsConstructor @AllArgsConstructor
public class UberAddress {

    @JsonProperty("street_address")
    private List<String> streetAddress;

    private String city;

    private String state;

    @JsonProperty("zip_code")
    private String postalCode;

    private String country;

}
