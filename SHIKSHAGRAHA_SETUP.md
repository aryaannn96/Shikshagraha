# 🎮 Shikshagraha v2.0 — Full Stack Setup

## Run in 2 terminals

### Terminal 1 — Backend (Java 17 + Maven required)
```bash
cd shikshagraha-v2/backend
mvn spring-boot:run
```
✅ Starts on http://localhost:8080
✅ H2 auto-created, 24 questions + demo users seeded
✅ H2 console: http://localhost:8080/h2-console

### Terminal 2 — Frontend (Node 18+ required)
```bash
cd shikshagraha-v2/frontend
npm install
npm run dev
```
✅ Opens on http://localhost:3000
✅ All /api calls proxied to backend automatically

## Demo credentials
| Role    | Username | Password  |
|---------|----------|-----------|
| Admin   | admin    | admin123  |
| Student | student  | pass123   |

## Switch to MySQL
1. Edit backend/src/main/resources/application.properties
2. Change: spring.profiles.active=h2 → spring.profiles.active=mysql
3. Edit application-mysql.properties with your credentials
4. Run: CREATE DATABASE shikshagraha; in MySQL
5. Restart backend

## Architecture (matches your class diagram)
- User → Student / Admin (inheritance)
- Student → GameSession (1..*)
- GameSession → Performance (1:1)
- Question → validated by AnalyticsService
- AuthenticationService: validateUser() + generateJWT()
- AnalyticsService: computePerformance() + generateReport()
- GameSession: calculateScore() + calculateAccuracy()
- Performance: identifyWeakSubject() + computePerformance()

## Fixes applied vs v1
1. ✅ Each DTO in its own .java file (no multi-class file compile error)
2. ✅ RAND() removed from HQL — Java-side shuffle for H2 compatibility
3. ✅ React stale closure fixed using useRef for game state
4. ✅ AdminController imports fixed
5. ✅ email field added to User (matches class diagram)
6. ✅ correctAnswer field name matches class diagram (was correctOption)
7. ✅ All class diagram methods implemented in entities/services
