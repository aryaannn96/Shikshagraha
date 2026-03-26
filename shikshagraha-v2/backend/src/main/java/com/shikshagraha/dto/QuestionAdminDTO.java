package com.shikshagraha.dto;
import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class QuestionAdminDTO {
    public Long   questionId;
    public String questionText, subject, difficulty;
    public String optionA, optionB, optionC, optionD;
    public Integer correctAnswer;
    public boolean active;
    public LocalDateTime createdAt, updatedAt;
}
