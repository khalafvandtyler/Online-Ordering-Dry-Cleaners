package com.dccove.backend.constant;

import lombok.Getter;

@Getter
public enum ExceptionErrorCode {
    OK(0, "Ok"),
    VALIDATION_ERROR(1001, "Validation Error"),
    CONSTRAINT_VIOLATION_ERROR(1002, "Constraint Violation Error"),
    MALFORMED_JSON_ERROR(1003, "Malformed JSON Error"),
    MISSING_PARAMETER_ERROR(1004, "Missing Parameter Error"),
    UNEXPECTED_ERROR(1005, "An Unexpected Error Occurred"),
    ILLEGAL_ARGUMENT(1006, "Illegal Argument"),
    INVALID_EMAIL_OR_PASSWORD(1007, "Invalid Email or Password"),
    INTERNAL_SERVER_ERROR(1008, "Internal Server Error"),
    ENTITY_NOT_FOUND(1009, "Entity Not Found"),
    ORDER_NOT_FOUND(1010, "Order Not Found"),
    STORE_NOT_FOUND(1011, "Store Not Found"),
    UBER_QUOTE_ERROR(1012, "Uber Quote Error"),
    DISCOUNT_NOT_FOUND(1013, "Discount Not Found"),
    EMAIL_EXISTS(1014, "Email Already Exists"),
    INVALID_PASSWORD(1015, "Invalid Password"),
    STORE_ALREADY_REGISTERED(1016, "Store Already Registered"),
    INVALID_ORDER_TYPE(1017, "Invalid Order Type"),
    STRIPE_PAYMENT_INTENT_ERROR(1018, "Stripe Payment Intent Error"),
    STRIPE_TRANSFER_ERROR(1019, "Stripe Transfer Error"),
    CURRENCY_MISMATCH(1020, "Currency Mismatch"),
    PRICE_MISMATCH(1021, "Price Mismatch"),
    OPERATOR_NOT_FOUND(1022, "Operator Not Found"),
    INVALID_CURRENT_PASSWORD(1023, "Invalid Current Password"),
    CHANGING_PASSWORD_TO_SAME_PASSWORD(1024, "Changing Password To Same Password"),
    OPERATOR_ALREADY_EXISTS(1025, "Operator Already Exists"),
    COUNTRY_NOT_SUPPORTED(1026, "Country Not Supported"),
    DISCOUNT_ALREADY_USED(1027, "Discount Already Used"),
    DISCOUNT_EXPIRED(1028, "Discount Expired"),
    DISCOUNT_OFFER_NOT_STARTED(1029, "Discount Offer Not Started"),
    FORGOTTEN_PASSWORD_LINK_EXPIRED(1030, "Forgotten Password Link is Expired"),
    FORGOTTEN_PASSWORD_LINK_ALREADY_USED(1031, "Forgotten Password Link is Already Used"),
    OPERATOR_SET_PASSWORD_LINK_EXPIRED(1032, "Operator Set Password Link is Expired"),
    OPERATOR_SET_PASSWORD_LINK_ALREADY_USED(1033, "Operator Set Password Link is Already Used"),
    CREATE_DELIVERY_FAILED(1034, "Failed to Create Delivery"),
    MISSING_STRIPE_ACCOUNT(1035, "Missing Stripe Account"),
    DELIVERY_QUOTE_ERROR(1036, "Delivery Quote Error"),
    OPERATOR_ROLE_DENIED(1037, "Operator does not have permission to perform this operation"),
    STRIPE_CONNECTED_ACCOUNT_CREATION_ERROR(1038, "Stripe Connected Account Creation Error"),
    REGISTRATION_EMAIL_VERIFICATION_SESSION_DOES_NOT_EXIST(1039, "Registration Email Verification, Session Doesn't Exist"),
    REGISTRATION_EMAIL_VERIFICATION_MAXIMUM_ATTEMPTS_EXCEEDED(1040, "Registration Email Verification, Maximum Attempts Exceeded"),
    REGISTRATION_EMAIL_VERIFICATION_EXPIRED_SESSION(1041, "Registration Email Verification, Session Expired"),
    REGISTRATION_EMAIL_VERIFICATION_INCORRECT_CODE(1042, "Registration Email Verification, Incorrect Code"),
    REGISTRATION_EMAIL_VERIFICATION_EMAIL_ALREADY_REGISTERED(1043, "Registration Email Verification, Email is Already Registered"),
    REGISTRATION_EMAIL_VERIFICATION_SESSION_ALREADY_USED(1044, "Registration Email Verification, Session is Already Used"),
    REVIEW_SESSION_EXPIRED(1045, "Review Session Expired"),
    ITEM_NAME_ALREADY_EXISTS_PER_CATEGORY_AND_STORE(1046, "Item Name Already Exists in This Category And Store"),
    OPERATOR_WITH_SAME_NAME_ALREADY_EXISTS(1047, "Operator With Same Name Already Exists"),
    AT_LEAST_ONE_ADMIN_OPERATOR_REQUIRED(1048, "At Least One Admin Operator Required"),
    STRIPE_REFUND_ERROR(1049, "Stripe Refund Error"),
    STORE_REGISTRATION_SESSION_HAS_BEEN_USED(1050, "Store Registration Session Has Been Used"),
    STORE_NOT_ACCEPTING_ORDERS(1051, "Store Not Accepting Orders"),
    SCHEDULED_ORDERS_AFFECTED_BY_NEW_BUSINESS_HOURS(1052, "Scheduled Orders Affected by New Business Hours"),
    BUSINESS_HOURS_CHANGE_WITHIN_TWO_HOURS(1053, "Business Hours Change Within Two Hours"),
    SOMETHING_WENT_WRONG(1054, "Something Went Wrong"),
    STORE_NOT_OPEN(1055, "Store Not Open"),
    REFUND_IS_LARGE(1056, "Refund is Large");

    private final int code;
    private final String message;

    ExceptionErrorCode(int code, String message) {
        this.code = code;
        this.message = message;
    }
}
