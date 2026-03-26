package com.shikshagraha.dto;
import lombok.*;
import java.time.LocalDateTime;
import java.util.Map;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class PerformanceDTO {
    public Map<String, SubjectStats> subjects;
    public Integer       totalGames, totalScore, bestScore, bestStreak;
    public Double        accuracy;
    public String        weakSubject;
    public LocalDateTime lastUpdated;
}
