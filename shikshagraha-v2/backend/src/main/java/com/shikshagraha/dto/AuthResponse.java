package com.shikshagraha.dto;
import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AuthResponse {
    public String token, type, username, name, email, role;
    public Long   userId;
}
