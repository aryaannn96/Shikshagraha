package com.shikshagraha.controller;
import com.shikshagraha.dto.*;
import com.shikshagraha.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/analytics") @RequiredArgsConstructor
public class AnalyticsController {
    private final AnalyticsService      analyticsService;
    private final AuthenticationService authService;

    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<PerformanceDTO>> myPerf() {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.computePerformance(authService.getCurrentUser())));
    }
}
