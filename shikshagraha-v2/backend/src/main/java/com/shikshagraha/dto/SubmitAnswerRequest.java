package com.shikshagraha.dto;
import jakarta.validation.constraints.*;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor
public class SubmitAnswerRequest {
    @NotNull public Long questionId;
    @NotNull @Min(0) @Max(3) public Integer selectedOption;
}
