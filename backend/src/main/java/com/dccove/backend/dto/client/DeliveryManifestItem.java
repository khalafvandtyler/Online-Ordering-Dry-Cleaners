package com.dccove.backend.dto.client;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class DeliveryManifestItem {

    @NotBlank(message = "Manifest item name is required")
    private String name;

    @NotNull(message = "Manifest item quantity is required")
    private Long quantity;

    @NotBlank(message = "Manifest item size is required")
    private String size;
}
