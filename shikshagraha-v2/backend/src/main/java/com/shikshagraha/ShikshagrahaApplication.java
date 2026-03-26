package com.shikshagraha;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ShikshagrahaApplication {
    public static void main(String[] args) {
        SpringApplication.run(ShikshagrahaApplication.class, args);
        System.out.println("""
            ╔══════════════════════════════════════════════╗
            ║  🎮 SHIKSHAGRAHA v2.0 BACKEND RUNNING        ║
            ║  API:        http://localhost:8080/api       ║
            ║  H2 Console: http://localhost:8080/h2-console ║
            ║  Users:      admin/admin123 · student/pass123 ║
            ╚══════════════════════════════════════════════╝
        """);
    }
}
