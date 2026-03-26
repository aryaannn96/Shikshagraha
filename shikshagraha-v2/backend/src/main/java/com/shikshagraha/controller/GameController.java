package com.shikshagraha.controller;
import com.shikshagraha.dto.*;
import com.shikshagraha.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/api/game") @RequiredArgsConstructor
public class GameController {
    private final QuestionService       questionService;
    private final GameService           gameService;
    private final AuthenticationService authService;

    /** DFD 2.1 - Receive/Fetch questions */
    @GetMapping("/questions")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<List<QuestionDTO>>> questions(
            @RequestParam(defaultValue="All") String subject,
            @RequestParam(defaultValue="All") String difficulty,
            @RequestParam(defaultValue="8")   int    count) {
        return ResponseEntity.ok(ApiResponse.ok(questionService.getForGame(subject, difficulty, count)));
    }

    /** DFD 2.2 - Validate Answer */
    @PostMapping("/validate")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<AnswerResultDTO>> validate(@Valid @RequestBody SubmitAnswerRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(questionService.validateAnswer(req.getQuestionId(), req.getSelectedOption())));
    }

    /** DFD 2.3 + 2.4 - Calculate score, save session, update performance */
    @PostMapping("/session")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<GameSessionDTO>> session(@Valid @RequestBody GameSessionRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Session saved", gameService.saveSession(authService.getCurrentUser(), req)));
    }

    @GetMapping("/sessions")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<List<GameSessionDTO>>> sessions() {
        return ResponseEntity.ok(ApiResponse.ok(gameService.getSessions(authService.getCurrentUser())));
    }

    @GetMapping("/leaderboard")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<LeaderboardEntry>>> leaderboard() {
        return ResponseEntity.ok(ApiResponse.ok(gameService.getLeaderboard()));
    }
}
