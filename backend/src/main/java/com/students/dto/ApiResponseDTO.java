package com.students.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.*;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponseDTO<T> {

    private T data;
    private int httpStatus;
    private String status;
    private String message;
    private LocalDateTime timestamp;

    public static <T> ApiResponseDTO<T> success(T data, String message) {
        return ApiResponseDTO.<T>builder()
                .data(data)
                .httpStatus(HttpStatus.OK.value())
                .status(HttpStatus.OK.name())
                .message(message)
                .timestamp(LocalDateTime.now())
                .build();
    }

    public static <T> ApiResponseDTO<T> created(T data, String message) {
        return ApiResponseDTO.<T>builder()
                .data(data)
                .httpStatus(HttpStatus.CREATED.value())
                .status(HttpStatus.CREATED.name())
                .message(message)
                .timestamp(LocalDateTime.now())
                .build();
    }

    public static <T> ApiResponseDTO<T> accepted(T data, String message) {
        return ApiResponseDTO.<T>builder()
                .data(data)
                .httpStatus(HttpStatus.ACCEPTED.value())
                .status(HttpStatus.ACCEPTED.name())
                .message(message)
                .timestamp(LocalDateTime.now())
                .build();
    }

    public static <T> ApiResponseDTO<T> noContent(String message) {
        return ApiResponseDTO.<T>builder()
                .httpStatus(HttpStatus.NO_CONTENT.value())
                .status(HttpStatus.NO_CONTENT.name())
                .message(message)
                .timestamp(LocalDateTime.now())
                .build();
    }

    public static <T> ApiResponseDTO<T> notFound(String message) {
        return ApiResponseDTO.<T>builder()
                .httpStatus(HttpStatus.NOT_FOUND.value())
                .status(HttpStatus.NOT_FOUND.name())
                .message(message)
                .timestamp(LocalDateTime.now())
                .build();
    }

    public static <T> ApiResponseDTO<T> error(HttpStatus httpStatus, String message) {
        return ApiResponseDTO.<T>builder()
                .httpStatus(httpStatus.value())
                .status(httpStatus.name())
                .message(message)
                .timestamp(LocalDateTime.now())
                .build();
    }
}
