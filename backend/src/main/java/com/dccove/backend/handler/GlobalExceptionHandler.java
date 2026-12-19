package com.dccove.backend.handler;

import com.dccove.backend.constant.ExceptionErrorCode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.http.converter.HttpMessageNotReadableException;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // Handle @Valid on @RequestBody
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ApiResponse<Map<String, String>> handleValidationErrors(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(error -> errors.put(error.getField(), error.getDefaultMessage()));
        return new ApiResponse<>(ExceptionErrorCode.VALIDATION_ERROR.getCode(),
                ExceptionErrorCode.VALIDATION_ERROR.getMessage(), HttpStatus.BAD_REQUEST, errors);
    }

    // Handle @Valid on query params, path variables, etc.
    @ExceptionHandler(ConstraintViolationException.class)
    public ApiResponse<Map<String, String>> handleConstraintViolation(ConstraintViolationException ex) {
        Map<String, String> errors = new HashMap<>();
        for (ConstraintViolation<?> violation : ex.getConstraintViolations()) {
            String field = violation.getPropertyPath().toString();
            String message = violation.getMessage();
            errors.put(field, message);
        }
        return new ApiResponse<>(ExceptionErrorCode.CONSTRAINT_VIOLATION_ERROR.getCode(),
                ExceptionErrorCode.CONSTRAINT_VIOLATION_ERROR.getMessage(), HttpStatus.BAD_REQUEST, errors);
    }

    // Handle malformed JSON input
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ApiResponse<Object> handleInvalidJson(HttpMessageNotReadableException ex) {
        return new ApiResponse<>(ExceptionErrorCode.MALFORMED_JSON_ERROR.getCode(),
                ExceptionErrorCode.MALFORMED_JSON_ERROR.getMessage(), HttpStatus.BAD_REQUEST, null);
    }

    // Handle missing required request parameters
    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ApiResponse<Object> handleMissingParams(MissingServletRequestParameterException ex) {
        String message = " - " + ex.getParameterName() + " parameter is missing";
        return new ApiResponse<>(ExceptionErrorCode.MISSING_PARAMETER_ERROR.getCode(),
                ExceptionErrorCode.MISSING_PARAMETER_ERROR.getMessage() + message, HttpStatus.BAD_REQUEST, null);
    }

    // Generic fallback handler
    @ExceptionHandler(Exception.class)
    public ApiResponse<Object> handleGeneralError(Exception ex) {
        return new ApiResponse<>(ExceptionErrorCode.UNEXPECTED_ERROR.getCode(),
                ExceptionErrorCode.UNEXPECTED_ERROR.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR, null);
    }

    @ExceptionHandler(ApiException.class)
    public ApiResponse<Object> handleApiException(ApiException ex) {
        return new ApiResponse<>(ex.getCode(), ex.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR, null);
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ApiResponse<Object> handleAccessDenied(AccessDeniedException ex) {
        return new ApiResponse<>(ExceptionErrorCode.OPERATOR_ROLE_DENIED.getCode(),
                ExceptionErrorCode.OPERATOR_ROLE_DENIED.getMessage(), HttpStatus.FORBIDDEN, null);
    }
}
