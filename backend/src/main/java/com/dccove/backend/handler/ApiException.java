package com.dccove.backend.handler;


import lombok.Getter;

@Getter
public class ApiException extends RuntimeException {

    private final int code;
    private final String message;

    public ApiException(int code, String message) {
        this.code = code;
        this.message = message;
    }
}
