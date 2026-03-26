package com.shikshagraha.service;
import com.shikshagraha.dto.*;
import com.shikshagraha.entity.*;
import com.shikshagraha.repository.GameSessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;

@Service @RequiredArgsConstructor
public class GameService {
    private final GameSessionRepository sessRepo;
    private final AnalyticsService      analyticsService;

    /** DFD 2.3 + 2.4: calculateScore, store session, update performance */
    @Transactional
    public GameSessionDTO saveSession(User user, GameSessionRequest req) {
        double accuracy = req.getTotalQuestions() == 0 ? 0.0
            : Math.round((req.getCorrectAnswers() * 100.0 / req.getTotalQuestions()) * 100.0) / 100.0;

        GameSession session = GameSession.builder()
            .user(user).subject(req.getSubject())
            .totalQuestions(req.getTotalQuestions()).correctAnswers(req.getCorrectAnswers())
            .wrongAnswers(req.getWrongAnswers()).score(req.getScore())
            .accuracy(accuracy).maxStreak(req.getMaxStreak()).timeSpent(req.getTimeSpent())
            .build();
        sessRepo.save(session);

        analyticsService.updateAfterSession(user, session);
        return toDTO(session);
    }

    public List<GameSessionDTO> getSessions(User user) {
        return sessRepo.findByUserOrderByDateDesc(user).stream().map(this::toDTO).collect(Collectors.toList());
    }

    /** Leaderboard from real DB data */
    public List<LeaderboardEntry> getLeaderboard() {
        List<Object[]> raw = sessRepo.findLeaderboardData();
        AtomicInteger rank = new AtomicInteger(1);
        return raw.stream().limit(20).map(r -> LeaderboardEntry.builder()
            .rank(rank.getAndIncrement())
            .userId(((Number) r[0]).longValue())
            .name((String) r[1])
            .totalScore(((Number) r[2]).longValue())
            .gamesPlayed(((Number) r[3]).longValue())
            .accuracy(r[4] != null ? Math.round(((Number) r[4]).doubleValue() * 100.0) / 100.0 : 0.0)
            .build()).collect(Collectors.toList());
    }

    private GameSessionDTO toDTO(GameSession s) {
        return GameSessionDTO.builder()
            .sessionId(s.getSessionId()).subject(s.getSubject())
            .totalQuestions(s.getTotalQuestions()).correctAnswers(s.getCorrectAnswers())
            .wrongAnswers(s.getWrongAnswers()).score(s.getScore()).accuracy(s.getAccuracy())
            .maxStreak(s.getMaxStreak()).timeSpent(s.getTimeSpent()).date(s.getDate()).build();
    }
}
