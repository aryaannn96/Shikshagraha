package com.shikshagraha.config;
import com.shikshagraha.entity.*;
import com.shikshagraha.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component @RequiredArgsConstructor @Slf4j
public class DataSeeder implements CommandLineRunner {
    private final UserRepository        userRepo;
    private final QuestionRepository    qRepo;
    private final PerformanceRepository perfRepo;
    private final PasswordEncoder       encoder;
    @Value("${app.seed-data:true}") private boolean seed;

    @Override
    public void run(String... args) {
        if (!seed || userRepo.count() > 0) return;
        log.info("🌱 Seeding demo data...");
        seedUsers();
        seedQuestions();
        log.info("✅ Seed complete!");
    }

    private void seedUsers() {
        User admin = User.builder().username("admin").name("Admin User")
            .email("admin@shikshagraha.com").password(encoder.encode("admin123"))
            .role(User.Role.ADMIN).build();
        userRepo.save(admin);

        User student = User.builder().username("student").name("Rahul Sharma")
            .email("rahul@shikshagraha.com").password(encoder.encode("pass123"))
            .role(User.Role.STUDENT).build();
        userRepo.save(student);

        Performance p = Performance.builder().user(student)
            .mathCorrect(8).mathTotal(12).physicsCorrect(6).physicsTotal(10)
            .chemCorrect(4).chemTotal(10).bioCorrect(7).bioTotal(10)
            .totalGames(5).totalScore(420).bestScore(110).bestStreak(4).build();
        p.computePerformance();
        perfRepo.save(p);

        log.info("👤 Users: admin/admin123 · student/pass123");
    }

    private void seedQuestions() {
        Object[][] data = {
            {"What is the derivative of x²?","Mathematics","EASY","x","2x","x²","2",1},
            {"What is ∫(2x)dx?","Mathematics","MEDIUM","x²+C","2x²+C","x+C","4x+C",0},
            {"sin(90°) = ?","Mathematics","EASY","0","0.5","√2/2","1",3},
            {"If f(x)=x³, f'(x) = ?","Mathematics","MEDIUM","3x","3x²","x²","2x³",1},
            {"Sum of angles in a triangle?","Mathematics","EASY","90°","180°","270°","360°",1},
            {"log₂(8) = ?","Mathematics","MEDIUM","2","3","4","6",1},
            {"SI unit of force?","Physics","EASY","Joule","Watt","Newton","Pascal",2},
            {"Speed of light in vacuum?","Physics","EASY","3×10⁸ m/s","3×10⁶ m/s","3×10¹⁰ m/s","3×10⁴ m/s",0},
            {"Ohm's Law formula?","Physics","EASY","V=IR","P=IV","F=ma","E=mc²",0},
            {"Unit of electric charge?","Physics","EASY","Ampere","Volt","Coulomb","Watt",2},
            {"F=ma is Newton's which law?","Physics","EASY","1st","2nd","3rd","4th",1},
            {"Formula for kinetic energy?","Physics","MEDIUM","mgh","½mv²","mv","Fd",1},
            {"Atomic number of Carbon?","Chemistry","EASY","6","8","12","14",0},
            {"Molecular formula of glucose?","Chemistry","MEDIUM","C₆H₁₂O₆","C₁₂H₂₂O₁₁","CH₂O","C₆H₆",0},
            {"pH of pure water?","Chemistry","EASY","5","6","7","8",2},
            {"Symbol Na is for which element?","Chemistry","EASY","Nitrogen","Sodium","Nickel","Neon",1},
            {"Valency of Oxygen?","Chemistry","EASY","1","2","3","4",1},
            {"Avogadro's number?","Chemistry","MEDIUM","6.022×10²³","6.022×10²²","3.14×10²³","1.38×10²³",0},
            {"Powerhouse of the cell?","Biology","EASY","Nucleus","Ribosome","Mitochondria","Golgi Body",2},
            {"Cell division is called?","Biology","MEDIUM","Meiosis only","Mitosis only","Both Mitosis & Meiosis","Neither",2},
            {"Oxygen is carried in blood by?","Biology","EASY","WBC","Platelets","Plasma","RBC",3},
            {"Basic unit of life?","Biology","EASY","Organ","Tissue","Cell","Atom",2},
            {"Photosynthesis means?","Biology","EASY","Breaking food","Making food via sunlight","Cell division","Respiration",1},
            {"DNA full form?","Biology","EASY","Deoxyribose Nucleic Acid","Deoxyribonucleic Acid","Dextroribonucleic Acid","Dinucleic Acid",1},
        };
        for (Object[] r : data) {
            qRepo.save(Question.builder()
                .questionText((String)r[0]).subject((String)r[1])
                .difficulty(Question.Difficulty.valueOf((String)r[2]))
                .optionA((String)r[3]).optionB((String)r[4]).optionC((String)r[5]).optionD((String)r[6])
                .correctAnswer((Integer)r[7]).active(true).build());
        }
        log.info("❓ Seeded {} questions", data.length);
    }
}
