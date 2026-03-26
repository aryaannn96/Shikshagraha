package com.shikshagraha.dto;
import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class LeaderboardEntry {
    public Integer rank;
    public Long    userId, totalScore, gamesPlayed;
    public String  name;
    public Double  accuracy;
}
