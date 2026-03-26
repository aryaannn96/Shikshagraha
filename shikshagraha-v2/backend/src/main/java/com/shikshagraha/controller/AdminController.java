package com.shikshagraha.controller;
import com.shikshagraha.dto.*;
import com.shikshagraha.entity.User;
import com.shikshagraha.repository.UserRepository;
import com.shikshagraha.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/api/admin") @RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    private final QuestionService   questionService;
    private final GameService       gameService;
    private final AnalyticsService  analyticsService;
    private final UserRepository    userRepo;

    // ── Questions (addQuestion, updateQuestion, viewReports from Admin class diagram) ──
    @GetMapping("/questions")
    public ResponseEntity<ApiResponse<List<QuestionAdminDTO>>> allQuestions() {
        return ResponseEntity.ok(ApiResponse.ok(questionService.getAllAdmin()));
    }
    @PostMapping("/questions")
    public ResponseEntity<ApiResponse<QuestionAdminDTO>> addQuestion(@Valid @RequestBody QuestionRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Question added", questionService.addQuestion(req)));
    }
    @PutMapping("/questions/{id}")
    public ResponseEntity<ApiResponse<QuestionAdminDTO>> updateQuestion(@PathVariable Long id, @Valid @RequestBody QuestionRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Updated", questionService.updateQuestion(id, req)));
    }
    @DeleteMapping("/questions/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteQuestion(@PathVariable Long id) {
        questionService.deleteQuestion(id); return ResponseEntity.ok(ApiResponse.ok("Deleted", null));
    }

    // ── Students (viewReports from Admin class diagram) ──
    @GetMapping("/students")
    public ResponseEntity<ApiResponse<List<StudentReportDTO>>> students() {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.generateReport()));
    }
    @GetMapping("/students/{id}/performance")
    public ResponseEntity<ApiResponse<PerformanceDTO>> studentPerf(@PathVariable Long id) {
        User u = userRepo.findById(id).orElseThrow(() -> new RuntimeException("Student not found"));
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.computePerformance(u)));
    }
    @GetMapping("/students/{id}/sessions")
    public ResponseEntity<ApiResponse<List<GameSessionDTO>>> studentSessions(@PathVariable Long id) {
        User u = userRepo.findById(id).orElseThrow(() -> new RuntimeException("Student not found"));
        return ResponseEntity.ok(ApiResponse.ok(gameService.getSessions(u)));
    }
    @GetMapping("/leaderboard")
    public ResponseEntity<ApiResponse<List<LeaderboardEntry>>> leaderboard() {
        return ResponseEntity.ok(ApiResponse.ok(gameService.getLeaderboard()));
    }
}
