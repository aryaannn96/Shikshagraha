package com.shikshagraha.repository;
import com.shikshagraha.entity.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface QuestionRepository extends JpaRepository<Question, Long> {
    List<Question> findByActiveTrue();
    List<Question> findBySubjectAndActiveTrue(String subject);
    List<Question> findByDifficultyAndActiveTrue(Question.Difficulty difficulty);
    List<Question> findBySubjectAndDifficultyAndActiveTrue(String subject, Question.Difficulty difficulty);
    long countBySubjectAndActiveTrue(String subject);
}
