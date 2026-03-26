package com.shikshagraha.repository;
import com.shikshagraha.entity.GameSession;
import com.shikshagraha.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface GameSessionRepository extends JpaRepository<GameSession, Long> {
    List<GameSession> findByUserOrderByDateDesc(User user);
    long countByUser(User user);

    @Query("SELECT gs.user.userId, gs.user.name, SUM(gs.score), COUNT(gs), AVG(gs.accuracy) " +
           "FROM GameSession gs GROUP BY gs.user.userId, gs.user.name ORDER BY SUM(gs.score) DESC")
    List<Object[]> findLeaderboardData();

    @Query("SELECT COALESCE(SUM(gs.score), 0) FROM GameSession gs WHERE gs.user = :user")
    Integer getTotalScore(@Param("user") User user);
}
