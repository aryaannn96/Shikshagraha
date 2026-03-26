package com.shikshagraha.controller;
import com.shikshagraha.dto.*;
import com.shikshagraha.entity.User;
import com.shikshagraha.service.AuthenticationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/auth") @RequiredArgsConstructor
public class AuthController {
    private final AuthenticationService authService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Registered successfully", authService.register(req)));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Login successful", authService.login(req)));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<AuthResponse>> me() {
        User u = authService.getCurrentUser();
        return ResponseEntity.ok(ApiResponse.ok(AuthResponse.builder()
            .userId(u.getUserId()).username(u.getUsername()).name(u.getName())
            .email(u.getEmail()).role(u.getRole().name()).build()));
    }
}
