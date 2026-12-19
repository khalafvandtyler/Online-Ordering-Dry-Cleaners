package com.dccove.backend.handler;

import com.dccove.backend.constant.ExceptionErrorCode;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;
import java.time.ZoneOffset;

@Getter
@Setter
@ToString
public class ApiResponse<T> {

    private int code;
    private String message;
    private int status;
    private LocalDateTime timestamp;
    private T data;

    public ApiResponse(int code, String message, HttpStatus status, T data) {
        this.code = code;
        this.message = message;
        this.status = status.value();
        this.timestamp = LocalDateTime.now(ZoneOffset.UTC);
        this.data = data;
    }

    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(ExceptionErrorCode.OK.getCode(), ExceptionErrorCode.OK.getMessage(), HttpStatus.OK, data);
    }

    public static <T> ApiResponse<T> error(int code, String message, HttpStatus status) {
        return new ApiResponse<>(code, message, status, null);
    }
}

