package com.shikshagraha.dto;
import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SubjectStats {
    public Integer correct, total;
    public Double  accuracy;
}
