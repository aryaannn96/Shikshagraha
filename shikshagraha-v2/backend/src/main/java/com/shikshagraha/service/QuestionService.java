package com.shikshagraha.service;
import com.shikshagraha.dto.*;
import com.shikshagraha.entity.Question;
import com.shikshagraha.repository.QuestionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
import java.util.stream.Collectors;

@Service @RequiredArgsConstructor
public class QuestionService {
    private final QuestionRepository repo;

    /** Get random questions for student game — no correct answer exposed */
    public List<QuestionDTO> getForGame(String subject, String difficulty, int count) {
        List<Question> all;
        boolean allSubj = "All".equalsIgnoreCase(subject);
        boolean allDiff = "All".equalsIgnoreCase(difficulty);

        if (allSubj && allDiff)         all = repo.findByActiveTrue();
        else if (!allSubj && allDiff)   all = repo.findBySubjectAndActiveTrue(subject);
        else if (allSubj)               all = repo.findByDifficultyAndActiveTrue(Question.Difficulty.valueOf(difficulty.toUpperCase()));
        else                            all = repo.findBySubjectAndDifficultyAndActiveTrue(subject, Question.Difficulty.valueOf(difficulty.toUpperCase()));

        Collections.shuffle(all);
        return all.stream().limit(count).map(this::toStudentDTO).collect(Collectors.toList());
    }

    /** validateAnswer - as per Question class diagram method */
    public AnswerResultDTO validateAnswer(Long questionId, int selected) {
        Question q = repo.findById(questionId)
            .orElseThrow(() -> new RuntimeException("Question not found: " + questionId));
        boolean correct = q.validateAnswer(selected);
        String correctText = getOptionText(q, q.getCorrectAnswer());
        return AnswerResultDTO.builder()
            .correct(correct).correctAnswer(q.getCorrectAnswer())
            .correctAnswerText(correctText).pointsEarned(correct ? 10 : 0).build();
    }

    /** Admin: addQuestion */
    @Transactional
    public QuestionAdminDTO addQuestion(QuestionRequest req) {
        Question q = Question.builder()
            .questionText(req.getQuestionText()).subject(req.getSubject())
            .difficulty(req.getDifficulty())
            .optionA(req.getOptionA()).optionB(req.getOptionB())
            .optionC(req.getOptionC()).optionD(req.getOptionD())
            .correctAnswer(req.getCorrectAnswer()).active(true).build();
        return toAdminDTO(repo.save(q));
    }

    /** Admin: updateQuestion */
    @Transactional
    public QuestionAdminDTO updateQuestion(Long id, QuestionRequest req) {
        Question q = repo.findById(id)
            .orElseThrow(() -> new RuntimeException("Question not found: " + id));
        q.setQuestionText(req.getQuestionText()); q.setSubject(req.getSubject());
        q.setDifficulty(req.getDifficulty());
        q.setOptionA(req.getOptionA()); q.setOptionB(req.getOptionB());
        q.setOptionC(req.getOptionC()); q.setOptionD(req.getOptionD());
        q.setCorrectAnswer(req.getCorrectAnswer());
        return toAdminDTO(repo.save(q));
    }

    @Transactional
    public void deleteQuestion(Long id) {
        Question q = repo.findById(id).orElseThrow(() -> new RuntimeException("Not found: " + id));
        q.setActive(false);
        repo.save(q);
    }

    public List<QuestionAdminDTO> getAllAdmin() {
        return repo.findAll().stream().map(this::toAdminDTO).collect(Collectors.toList());
    }

    private QuestionDTO toStudentDTO(Question q) {
        return QuestionDTO.builder().questionId(q.getQuestionId())
            .questionText(q.getQuestionText()).subject(q.getSubject())
            .difficulty(q.getDifficulty().name())
            .options(List.of(q.getOptionA(),q.getOptionB(),q.getOptionC(),q.getOptionD())).build();
    }
    private QuestionAdminDTO toAdminDTO(Question q) {
        return QuestionAdminDTO.builder().questionId(q.getQuestionId())
            .questionText(q.getQuestionText()).subject(q.getSubject())
            .difficulty(q.getDifficulty().name()).optionA(q.getOptionA())
            .optionB(q.getOptionB()).optionC(q.getOptionC()).optionD(q.getOptionD())
            .correctAnswer(q.getCorrectAnswer()).active(q.isActive())
            .createdAt(q.getCreatedAt()).updatedAt(q.getUpdatedAt()).build();
    }
    private String getOptionText(Question q, int i) {
        return switch(i) { case 0->q.getOptionA(); case 1->q.getOptionB(); case 2->q.getOptionC(); default->q.getOptionD(); };
    }
}
