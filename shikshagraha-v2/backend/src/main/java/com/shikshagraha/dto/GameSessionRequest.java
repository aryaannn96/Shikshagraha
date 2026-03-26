package com.shikshagraha.dto;
import jakarta.validation.constraints.*;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor
public class GameSessionRequest {
    @NotBlank public String  subject;
    @NotNull  public Integer totalQuestions, correctAnswers, wrongAnswers, score, maxStreak;
    @NotNull  public Long    timeSpent;
}
