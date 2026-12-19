package com.dccove.backend.constant;

import lombok.Getter;

@Getter
public enum LocaleEnum {
    EN_US("en-US"),
    EN_CA("en-CA"),
    FR_CA("fr-CA");

    private final String code;

    LocaleEnum(String code) {
        this.code = code;
    }
}
