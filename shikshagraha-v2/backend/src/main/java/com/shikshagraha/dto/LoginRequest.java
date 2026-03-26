package com.shikshagraha.dto;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor
public class LoginRequest {
    @NotBlank public String username;
    @NotBlank public String password;
}
