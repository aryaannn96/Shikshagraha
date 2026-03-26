package com.shikshagraha.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "game_sessions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class GameSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long sessionId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String subject;

    @Column(nullable = false)
    private Integer totalQuestions;

    @Column(nullable = false)
    private Integer correctAnswers;

    @Column(nullable = false)
    private Integer wrongAnswers;

    @Column(nullable = false)
    private Integer score;

    @Column(nullable = false)
    private Double accuracy;

    @Column(nullable = false)
    private Integer maxStreak;

    /** timeSpent in seconds — matches class diagram timeSpent:int */
    @Column(nullable = false)
    private Long timeSpent;

    @Column(nullable = false, updatable = false)
    private LocalDateTime date;

    @PrePersist
    protected void onCreate() { date = LocalDateTime.now(); }

    /** calculateScore — as per class diagram */
    public static int calculateScore(int correct, int streak, int timeLeft) {
        return (correct * 10) + (streak * 2) + (timeLeft / 2);
    }

    /** calculateAccuracy — as per class diagram */
    public double calculateAccuracy() {
        if (totalQuestions == null || totalQuestions == 0) return 0.0;
        return (correctAnswers * 100.0) / totalQuestions;
    }
}
