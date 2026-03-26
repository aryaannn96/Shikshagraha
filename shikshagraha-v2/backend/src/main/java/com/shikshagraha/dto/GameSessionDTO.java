package com.shikshagraha.dto;
import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class GameSessionDTO {
    public Long          sessionId;
    public String        subject;
    public Integer       totalQuestions, correctAnswers, wrongAnswers, score, maxStreak;
    public Double        accuracy;
    public Long          timeSpent;
    public LocalDateTime date;
}
