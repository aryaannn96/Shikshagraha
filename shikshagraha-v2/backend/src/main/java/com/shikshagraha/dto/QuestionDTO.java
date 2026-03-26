package com.shikshagraha.dto;
import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class QuestionDTO {
    public Long         questionId;
    public String       questionText, subject, difficulty;
    public List<String> options;
}
