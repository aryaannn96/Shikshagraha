package com.shikshagraha.dto;
import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AnswerResultDTO {
    public boolean correct;
    public Integer correctAnswer;
    public String  correctAnswerText;
    public Integer pointsEarned;
}
