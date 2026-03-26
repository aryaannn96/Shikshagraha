# 🎮 Shikshagraha — Science Arena

<p align="center">
  <img src="https://img.shields.io/badge/Java-17-orange?style=for-the-badge&logo=java&logoColor=white"/>
  <img src="https://img.shields.io/badge/Spring_Boot-3.2-6DB33F?style=for-the-badge&logo=springboot&logoColor=white"/>
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black"/>
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white"/>
  <img src="https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white"/>
  <img src="https://img.shields.io/badge/H2-In--Memory-0000BB?style=for-the-badge"/>
  <img src="https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white"/>
  <img src="https://img.shields.io/badge/Canvas_API-Game_Engine-FF6B6B?style=for-the-badge"/>
</p>

> A **gamified learning platform** that makes academic preparation addictive. Play a space shooter, answer MCQs mid-battle, earn powerups, defeat bosses — and actually learn while doing it.

---

## 🚀 What Is This?

Shikshagraha turns boring MCQ practice into a real game. Instead of sitting through a static quiz, you:

- Fly a **spaceship** and shoot down alien enemies
- Get **MCQ popups mid-battle** — answer correctly to get powerups
- Fight through **waves and boss fights** that get harder each level
- Track your **subject-wise accuracy and weak areas** on a personal dashboard
- Compete on a **leaderboard** with other students

All game sessions are stored in a real database. Your performance analytics, weak subject detection, and weekly trends are powered by actual data — not mocks.

---

## ✨ Features

### 🎮 Space Shooter Game Engine
- Built entirely with **HTML5 Canvas API** (no external game library)
- Move with `← →` / `A D`, shoot with `Space`
- Kill enemies → MCQ popup appears mid-game
- Correct answer → random **powerup** activates
- Wrong answer → no powerup, game continues
- Every **3rd wave = Boss Fight** (bigger ship, spread bullets, HP bar)
- 9 waves total → win screen

### ⚡ 5 Powerups
| Powerup | Effect |
|---|---|
| 🛡️ Shield | Blocks the next hit |
| 🔥 Rapid Fire | 3× fire rate for 8 seconds |
| 💫 Spread Shot | Triple bullets for 8 seconds |
| 💣 Screen Bomb | Instantly destroys 8 enemies |
| ❤️ Heal | Restores 1 life |

### 👤 Student Features
- Register / Login with JWT auth
- Play the game — sessions auto-saved to DB
- Dashboard — live stats (games played, total score, accuracy %)
- Analytics — subject-wise accuracy bars, weak subject detection
- Leaderboard — ranked against other students
- Profile — XP / level system with 12 unlockable achievements

### 👨‍💼 Admin Features
- Add, edit, delete MCQ questions
- Filter by subject and difficulty
- View all student performance reports
- See weak subject per student

---

## 🏗 Architecture

```
┌─────────────────────────────────────┐
│        React 18 + Vite 5            │  ← Frontend (port 3000)
│   Canvas Game | Dashboard | Auth    │
└──────────────┬──────────────────────┘
               │ REST API (Axios + JWT)
┌──────────────▼──────────────────────┐
│        Spring Boot 3.2              │  ← Backend (port 8080)
│  AuthController | GameController    │
│  AnalyticsController | AdminCtrl    │
└──────────────┬──────────────────────┘
               │ JPA / Hibernate
┌──────────────▼──────────────────────┐
│     H2 (dev) / MySQL (prod)         │
│  Users | Questions | GameSessions   │
│  Performance                        │
└─────────────────────────────────────┘
```

---

## 🛠 Tech Stack

### Backend
- **Java 17** + **Spring Boot 3.2**
- **Spring Security** + **JWT** (jjwt 0.11.5) — stateless auth
- **Spring Data JPA** + **Hibernate** — ORM
- **H2** — in-memory DB for dev (auto-starts, zero config)
- **MySQL** — production database (one-line switch)
- **Lombok** — boilerplate reduction
- **Spring Validation** — request validation

### Frontend
- **React 18** — UI framework
- **Vite 5** — dev server + bundler
- **Axios** — HTTP client with JWT interceptor
- **HTML5 Canvas API** — entire game engine built from scratch

---

## ⚡ Getting Started

### Prerequisites
- Java 17+
- Node.js 18+
- Maven

### Run the Backend

```bash
cd backend
mvn spring-boot:run
```

Backend starts on `http://localhost:8080`
H2 auto-creates and seeds **24 questions + demo users** on first run.

### Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend starts on `http://localhost:3000`

### Demo Credentials

| Role | Username | Password |
|---|---|---|
| Student | `student` | `pass123` |
| Admin | `admin` | `admin123` |

---

## 🔄 Switch to MySQL (Production)

In `backend/src/main/resources/application.properties`, change:

```properties
spring.profiles.active=h2
```
to:
```properties
spring.profiles.active=mysql
```

Then fill in your credentials in `application-mysql.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/shikshagraha
spring.datasource.username=your_username
spring.datasource.password=your_password
```

---

## 📁 Project Structure

```
shikshagraha-v2/
├── backend/
│   └── src/main/java/com/shikshagraha/
│       ├── entity/         ← User, Question, GameSession, Performance
│       ├── repository/     ← 4 JPA repositories
│       ├── service/        ← Auth, Game, Question, Analytics
│       ├── controller/     ← Auth, Game, Analytics, Admin
│       ├── security/       ← JWT utils, filter, UserDetailsService
│       ├── config/         ← SecurityConfig, DataSeeder
│       └── dto/            ← All request/response DTOs
└── frontend/
    └── src/
        ├── api/            ← client.js — all 15 API calls
        ├── context/        ← AuthContext — JWT management
        └── pages/
            ├── AuthPage    ← Login / Register
            ├── GamePage    ← Space shooter + MCQ engine
            ├── DashboardPage
            ├── AnalyticsPage
            ├── LeaderboardPage
            ├── ProfilePage
            └── AdminPanel
```

---

## 🗃 Database Schema

| Table | Key Columns |
|---|---|
| `users` | id, username, email, password, role |
| `questions` | id, text, optionA–D, correctAnswer, subject, difficulty |
| `game_sessions` | id, user_id, score, accuracy, subject, timestamp |
| `performance` | id, user_id, totalGames, avgAccuracy, weakSubject |

---

## 🔮 Future Enhancements

- [ ] AI-based question recommendation
- [ ] Multiplayer real-time battles
- [ ] Mobile app (React Native)
- [ ] Cloud deployment (AWS / Railway)
- [ ] More game levels and subjects

---

## 👨‍💻 Built By

**Rishabh S** — [GitHub](https://github.com/RishabhS-dev)

> Built as a college minor project at SRM Institute. Faculty approved. Selected for department exhibition.
