package com.shikshagraha.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "questions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Question {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long questionId;

    @NotBlank
    @Column(nullable = false, length = 1000)
    private String questionText;

    @NotBlank
    @Column(nullable = false)
    private String subject;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Difficulty difficulty;

    @NotBlank @Column(nullable = false) private String optionA;
    @NotBlank @Column(nullable = false) private String optionB;
    @NotBlank @Column(nullable = false) private String optionC;
    @NotBlank @Column(nullable = false) private String optionD;

    /** 0=A, 1=B, 2=C, 3=D */
    @NotNull
    @Column(nullable = false)
    private Integer correctAnswer;

    @Column(nullable = false)
    private boolean active = true;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column
    private LocalDateTime updatedAt;

    @PrePersist  protected void onCreate()  { createdAt = updatedAt = LocalDateTime.now(); }
    @PreUpdate   protected void onUpdate()  { updatedAt = LocalDateTime.now(); }

    public enum Difficulty { EASY, MEDIUM, HARD }

    /** validateAnswer — used by AnalyticsService */
    public boolean validateAnswer(int selected) {
        return this.correctAnswer == selected;
    }
}
