package com.shikshagraha.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "performance")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Performance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    // Subject-wise stats
    @Column(nullable = false) @Builder.Default private Integer mathCorrect   = 0;
    @Column(nullable = false) @Builder.Default private Integer mathTotal     = 0;
    @Column(nullable = false) @Builder.Default private Integer physicsCorrect= 0;
    @Column(nullable = false) @Builder.Default private Integer physicsTotal  = 0;
    @Column(nullable = false) @Builder.Default private Integer chemCorrect   = 0;
    @Column(nullable = false) @Builder.Default private Integer chemTotal     = 0;
    @Column(nullable = false) @Builder.Default private Integer bioCorrect    = 0;
    @Column(nullable = false) @Builder.Default private Integer bioTotal      = 0;

    // Overall — matches class diagram
    @Column(nullable = false) @Builder.Default private Integer totalGames    = 0;
    @Column(nullable = false) @Builder.Default private Integer totalScore    = 0;
    @Column(nullable = false) @Builder.Default private Integer bestScore     = 0;
    @Column(nullable = false) @Builder.Default private Integer bestStreak    = 0;

    /** accuracy — as per class diagram */
    @Column(nullable = false) @Builder.Default private Double accuracy       = 0.0;

    /** weakSubject — as per class diagram */
    @Column @Builder.Default private String weakSubject = "N/A";

    @Column(nullable = false)
    private LocalDateTime lastUpdated;

    @PrePersist @PreUpdate
    protected void onUpdate() { lastUpdated = LocalDateTime.now(); }

    // ── Computed per-subject accuracies ──────────────────────────────────────

    public double getMathAccuracy()    { return pct(mathCorrect,    mathTotal); }
    public double getPhysicsAccuracy() { return pct(physicsCorrect, physicsTotal); }
    public double getChemAccuracy()    { return pct(chemCorrect,    chemTotal); }
    public double getBioAccuracy()     { return pct(bioCorrect,     bioTotal); }

    private double pct(int correct, int total) {
        return total == 0 ? 0.0 : Math.round((correct * 100.0 / total) * 100.0) / 100.0;
    }

    /** computePerformance — as per AnalyticsService in class diagram */
    public void computePerformance() {
        int total   = mathTotal + physicsTotal + chemTotal + bioTotal;
        int correct = mathCorrect + physicsCorrect + chemCorrect + bioCorrect;
        this.accuracy    = total == 0 ? 0.0 : Math.round((correct * 100.0 / total) * 100.0) / 100.0;
        this.weakSubject = identifyWeakSubject();
    }

    /** identifyWeakSubject — as per class diagram */
    public String identifyWeakSubject() {
        double[] accs  = { getMathAccuracy(), getPhysicsAccuracy(), getChemAccuracy(), getBioAccuracy() };
        String[] names = { "Mathematics", "Physics", "Chemistry", "Biology" };
        int[]   totals = { mathTotal, physicsTotal, chemTotal, bioTotal };

        String weak = "N/A";
        double min  = Double.MAX_VALUE;
        for (int i = 0; i < 4; i++) {
            if (totals[i] > 0 && accs[i] < min) { min = accs[i]; weak = names[i]; }
        }
        return weak;
    }
}
