package com.shikshagraha.dto;
import com.shikshagraha.entity.User;
import jakarta.validation.constraints.*;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor
public class RegisterRequest {
    @NotBlank @Size(min=3,max=50) public String   username;
    @NotBlank                     public String   name;
    @NotBlank @Email              public String   email;
    @NotBlank @Size(min=6)        public String   password;
    @NotNull                      public User.Role role;
}
