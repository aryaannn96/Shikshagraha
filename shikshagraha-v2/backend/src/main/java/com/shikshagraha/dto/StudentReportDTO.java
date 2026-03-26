package com.shikshagraha.dto;
import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class StudentReportDTO {
    public Long   userId;
    public String name, username, email;
    public Integer totalGames, totalScore;
    public Double  accuracy;
    public String  weakSubject;
    public LocalDateTime joinedAt;
}
