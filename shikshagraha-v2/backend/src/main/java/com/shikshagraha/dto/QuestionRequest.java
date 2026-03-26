package com.shikshagraha.dto;
import com.shikshagraha.entity.Question;
import jakarta.validation.constraints.*;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor
public class QuestionRequest {
    @NotBlank public String questionText, subject, optionA, optionB, optionC, optionD;
    @NotNull  public Question.Difficulty difficulty;
    @NotNull @Min(0) @Max(3) public Integer correctAnswer;
}
