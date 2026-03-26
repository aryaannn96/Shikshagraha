package com.shikshagraha.repository;
import com.shikshagraha.entity.Performance;
import com.shikshagraha.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface PerformanceRepository extends JpaRepository<Performance, Long> {
    Optional<Performance> findByUser(User user);
}
