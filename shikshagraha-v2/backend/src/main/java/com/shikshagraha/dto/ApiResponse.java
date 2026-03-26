package com.shikshagraha.dto;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ApiResponse<T> {
    public boolean success;
    public String  message;
    public T       data;

    public static <T> ApiResponse<T> ok(T d)              { return new ApiResponse<>(true,  "Success", d); }
    public static <T> ApiResponse<T> ok(String m, T d)    { return new ApiResponse<>(true,  m, d); }
    public static <T> ApiResponse<T> error(String m)       { return new ApiResponse<>(false, m, null); }
}
