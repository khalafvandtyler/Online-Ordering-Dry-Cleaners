package com.dccove.backend.handler;

import com.dccove.backend.constant.ExceptionErrorCode;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Collections;
import java.util.List;
import java.util.function.Function;

@Getter
@Setter
@ToString
public class PagedApiResponse<T> {

    private int code;
    private String message;
    private int status;
    private List<T> data;
    private int pageNumber;
    private int pageSize;
    private long totalElements;
    private int totalPages;
    private boolean last;
    private LocalDateTime timestamp;

    public PagedApiResponse(int code, String message, HttpStatus status, Page<T> pageData) {
        this.code = code;
        this.message = message;
        this.status = status.value();
        this.timestamp = LocalDateTime.now(ZoneOffset.UTC);
        if (pageData != null && pageData.hasContent()) {
            this.data = pageData.getContent();
            this.pageNumber = pageData.getNumber();
            this.pageSize = pageData.getSize();
            this.totalElements = pageData.getTotalElements();
            this.totalPages = pageData.getTotalPages();
            this.last = pageData.isLast();
        } else {
            this.data = Collections.emptyList();
            this.pageNumber = 0;
            this.pageSize = 0;
            this.totalElements = 0;
            this.totalPages = 0;
            this.last = true;
        }
    }

    public PagedApiResponse(int code, String message, HttpStatus status,
                            List<T> data, int pageNumber, int pageSize,
                            long totalElements, int totalPages, boolean last) {
        this.code = code;
        this.message = message;
        this.status = status.value();
        this.timestamp = LocalDateTime.now(ZoneOffset.UTC);
        this.data = data;
        this.pageNumber = pageNumber;
        this.pageSize = pageSize;
        this.totalElements = totalElements;
        this.totalPages = totalPages;
        this.last = last;
    }

    //public static <T> PagedApiResponse<T> ok(Page<T> pageData) {
    //    return new PagedApiResponse<>(ExceptionErrorCode.OK.getCode(), ExceptionErrorCode.OK.getMessage(), HttpStatus.OK, pageData);
    //}

    public static <T> PagedApiResponse<T> error(int code, String message, HttpStatus status) {
        return new PagedApiResponse<>(code, message, status, Collections.emptyList(), 0, 0, 0, 0, true);
    }

    public static <T> PagedApiResponse<T> ok(List<T> data, int pageNumber, int pageSize,
                                             long totalElements, int totalPages, boolean last) {
        return new PagedApiResponse<>(
                ExceptionErrorCode.OK.getCode(),
                ExceptionErrorCode.OK.getMessage(),
                HttpStatus.OK,
                data == null ? Collections.emptyList() : data,
                pageNumber,
                pageSize,
                totalElements,
                totalPages,
                last
        );
    }

    public static <E, D> PagedApiResponse<D> ok(Page<E> entityPage, Function<E, D> mapper) {
        if (entityPage == null || entityPage.getContent().isEmpty()) {
            return PagedApiResponse.ok(Collections.emptyList(), 0, 0, 0, 0, true);
        }
        List<D> dtoList = entityPage.getContent().stream()
                .map(mapper)
                .toList();
        return PagedApiResponse.ok(dtoList, entityPage.getNumber(), entityPage.getSize(), entityPage.getTotalElements(),
                entityPage.getTotalPages(), entityPage.isLast());
    }
}


