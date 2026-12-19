package com.dccove.backend.dto.client;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.util.List;

@Getter
@Setter
@ToString
public class DeliveryRequestDTO {

    private String quoteId;

    private String quoteProviderName;

    private String regionCode;

    @NotBlank(message = "Pickup name is required")
    private String pickupName;

    @NotNull(message = "Pickup address is required")
    private BaseDeliveryAddressRequestDTO pickupAddress;

    @NotBlank(message = "Pickup phone number is required")
    private String pickupPhoneNumber;

    @NotBlank(message = "Drop off name is required")
    private String dropOffName;

    @NotNull(message = "Drop off address is required")
    private BaseDeliveryAddressRequestDTO dropOffAddress;

    @NotBlank(message = "Drop off phone number is required")
    private String dropOffPhoneNumber;

    @NotEmpty(message = "Manifest items are required")
    private List<DeliveryManifestItem> manifestItems;

    @NotBlank(message = "External id is required")
    private String externalId;

    /**
     * Beginning of the window when an order must be picked up
     */
    private String pickupReadyAt;

    /**
     * Beginning of the window when an order must be dropped off
     */
    private String dropOffReadyAt;

    private String pickupNotes;

    private String dropOffNotes;

    private String undeliverableAction;

}
