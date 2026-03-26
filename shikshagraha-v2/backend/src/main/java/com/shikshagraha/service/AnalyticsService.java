package com.shikshagraha.service;
import com.shikshagraha.dto.*;
import com.shikshagraha.entity.*;
import com.shikshagraha.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.*;

@Service @RequiredArgsConstructor
public class AnalyticsService {
    private final PerformanceRepository perfRepo;
    private final GameSessionRepository sessRepo;
    private final UserRepository        userRepo;

    /** computePerformance - as per class diagram AnalyticsService */
    public PerformanceDTO computePerformance(User user) {
        Performance p = perfRepo.findByUser(user).orElse(emptyPerf(user));

        Map<String, SubjectStats> subjects = new LinkedHashMap<>();
        subjects.put("Mathematics", SubjectStats.builder().correct(p.getMathCorrect()).total(p.getMathTotal()).accuracy(p.getMathAccuracy()).build());
        subjects.put("Physics",     SubjectStats.builder().correct(p.getPhysicsCorrect()).total(p.getPhysicsTotal()).accuracy(p.getPhysicsAccuracy()).build());
        subjects.put("Chemistry",   SubjectStats.builder().correct(p.getChemCorrect()).total(p.getChemTotal()).accuracy(p.getChemAccuracy()).build());
        subjects.put("Biology",     SubjectStats.builder().correct(p.getBioCorrect()).total(p.getBioTotal()).accuracy(p.getBioAccuracy()).build());

        return PerformanceDTO.builder()
            .subjects(subjects)
            .totalGames(p.getTotalGames() != null ? p.getTotalGames() : 0)
            .totalScore(p.getTotalScore() != null ? p.getTotalScore() : 0)
            .bestScore(p.getBestScore()   != null ? p.getBestScore()  : 0)
            .bestStreak(p.getBestStreak() != null ? p.getBestStreak() : 0)
            .accuracy(p.getAccuracy()     != null ? p.getAccuracy()   : 0.0)
            .weakSubject(p.getWeakSubject() != null ? p.getWeakSubject() : "N/A")
            .lastUpdated(p.getLastUpdated() != null ? p.getLastUpdated() : LocalDateTime.now())
            .build();
    }

    /** generateReport - as per class diagram AnalyticsService */
    public List<StudentReportDTO> generateReport() {
        return userRepo.findAll().stream()
            .filter(u -> u.getRole() == User.Role.STUDENT)
            .map(u -> {
                Performance p = perfRepo.findByUser(u).orElse(emptyPerf(u));
                return StudentReportDTO.builder()
                    .userId(u.getUserId()).name(u.getName()).username(u.getUsername())
                    .email(u.getEmail())
                    .totalGames(p.getTotalGames()   != null ? p.getTotalGames()   : 0)
                    .totalScore(p.getTotalScore()   != null ? p.getTotalScore()   : 0)
                    .accuracy(p.getAccuracy()       != null ? p.getAccuracy()     : 0.0)
                    .weakSubject(p.getWeakSubject() != null ? p.getWeakSubject()  : "N/A")
                    .joinedAt(u.getCreatedAt())
                    .build();
            }).toList();
    }

    /** Update performance after a game session */
    @Transactional
    public void updateAfterSession(User user, GameSession session) {
        Performance p = perfRepo.findByUser(user).orElse(emptyPerf(user));
        p.setUser(user);

        String subj    = session.getSubject();
        int    correct = session.getCorrectAnswers();
        int    total   = session.getTotalQuestions();

        switch(subj) {
            case "Mathematics" -> { p.setMathCorrect(p.getMathCorrect()+correct);       p.setMathTotal(p.getMathTotal()+total); }
            case "Physics"     -> { p.setPhysicsCorrect(p.getPhysicsCorrect()+correct); p.setPhysicsTotal(p.getPhysicsTotal()+total); }
            case "Chemistry"   -> { p.setChemCorrect(p.getChemCorrect()+correct);       p.setChemTotal(p.getChemTotal()+total); }
            case "Biology"     -> { p.setBioCorrect(p.getBioCorrect()+correct);         p.setBioTotal(p.getBioTotal()+total); }
            default -> {
                int q = Math.max(total / 4, 1), c = correct / 4;
                p.setMathCorrect(p.getMathCorrect()+c);       p.setMathTotal(p.getMathTotal()+q);
                p.setPhysicsCorrect(p.getPhysicsCorrect()+c); p.setPhysicsTotal(p.getPhysicsTotal()+q);
                p.setChemCorrect(p.getChemCorrect()+c);       p.setChemTotal(p.getChemTotal()+q);
                p.setBioCorrect(p.getBioCorrect()+c);         p.setBioTotal(p.getBioTotal()+q);
            }
        }
        p.setTotalGames(p.getTotalGames() + 1);
        p.setTotalScore(p.getTotalScore() + session.getScore());
        p.setBestScore(Math.max(p.getBestScore(), session.getScore()));
        p.setBestStreak(Math.max(p.getBestStreak(), session.getMaxStreak()));
        p.computePerformance();
        perfRepo.save(p);
    }

    private Performance emptyPerf(User user) {
        return Performance.builder()
            .user(user)
            .lastUpdated(LocalDateTime.now())
            .build();
    }
}
