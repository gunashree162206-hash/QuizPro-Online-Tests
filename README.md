# QuizPro Online Tests

A full-stack online examination and quiz management platform developed as part of the **Cynaris Full Stack Development Internship**.

## Project Overview

QuizPro Online Tests allows students to register, log in securely, attempt subject- and difficulty-based timed multiple-choice quizzes, get instant server-graded results with full answer review, track achievements, and compete on a real-time leaderboard.

Administrators can create and delete quizzes, monitor registered students, review login history, inspect quiz activities, and view platform statistics through the Admin Dashboard.

## Features

### Student Module
- Student registration and login with Laravel Sanctum Bearer token authentication
- Subject-wise and level-based quizzes across **3 subjects × 3 levels (90 real questions)**:
  - **General Knowledge** (Beginner, Intermediate, Advanced)
  - **Computer Fundamentals** (Beginner, Intermediate, Advanced)
  - **Web Development** (Beginner, Intermediate, Advanced)
- Level progression (score 60% or higher to unlock the next level)
- Server-synced countdown timer (refreshing the page **resumes** the active attempt without resetting the timer)
- Live answer auto-save to the database before expiry
- Automatic submission and strict server-side timer expiry enforcement
- Prevention of duplicate submissions and cross-student access
- Authoritative server-side grading using question marks (`questions.marks`)
- Permanent storage of quiz attempts and selected answers in the database
- Detailed result page showing percentage, marks scored, correct, wrong, unanswered, pass/fail status, timeout status, and full answer review
- Public **Top 10 Leaderboard** backed by real database aggregation with:
  - Subject and difficulty-level filtering
  - Consistent competition tie ranking (`1, 1, 3`)
  - 10 points per correct answer
  - No public exposure of student email addresses

### Admin Module
- Role-protected Admin Dashboard (`auth:sanctum` + `admin` middleware)
- Create quizzes with 9 questions (3 Easy, 3 Medium, 3 Hard; 4 options each; exactly 1 correct answer per question)
- Authoritative total marks calculation from question marks
- Delete quizzes along with related questions, answers, and attempts
- View dashboard summary statistics (Total Quizzes, Active Quizzes, Total Students, Total Attempts, Average Score)
- View registered students with college, place, registration date, last login, and attempt counts
- View student login history (timestamp & IP address)
- View student quiz activities (marks, percentage, status, start & completion timestamps)
- View Top 10 leaderboard

## Technologies Used

| Category | Technologies |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Static Server | Node.js, Express 5 (`server.js`) |
| Backend | PHP 8.3, Laravel 13, REST API |
| Authentication | Laravel Sanctum (Bearer tokens) |
| Database | MySQL (local development), PostgreSQL (Render production) |
| Testing | PHPUnit / Laravel Feature Tests |
| Version Control | Git, GitHub |
| Deployment | Render (Docker Web Service for Laravel API + PostgreSQL) |

## Project Structure

```text
QuizPro-Online-Tests/
├── api-config.js               # Environment-aware API URL (local vs Render)
├── login.html / login.css / login.js
├── server.js                   # Express static server for frontend pages
├── package.json
├── admin/
│   ├── admin-dashboard.html
│   ├── admin-dashboard.css
│   └── admin-dashboard.js
├── student/
│   ├── student-dashboard.html
│   ├── student-dashboard.css
│   └── student-dashboard.js
├── quiz/
│   ├── quiz.html
│   ├── quiz.css
│   ├── quiz.js                 # Quiz UI + 90-question bank + server sync
│   └── result.html             # Result display + answer review
├── backend/
│   ├── Dockerfile              # Render PHP 8.3 + Apache deployment
│   ├── app/
│   │   ├── Http/Controllers/
│   │   │   ├── Api/
│   │   │   │   ├── AuthController.php
│   │   │   │   ├── QuizController.php
│   │   │   │   ├── QuizAttemptController.php
│   │   │   │   ├── AdminQuizController.php
│   │   │   │   └── AdminStudentController.php
│   │   │   └── QuizSubmissionController.php
│   │   ├── Http/Middleware/AdminMiddleware.php
│   │   └── Models/
│   ├── config/cors.php
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/QuestionBankSeeder.php
│   ├── routes/api.php
│   └── tests/Feature/QuizApiTest.php
└── README.md
```

## Installation & Local Setup

### 1. Clone the Repository

```bash
git clone https://github.com/gunashree162206-hash/QuizPro-Online-Tests.git
cd QuizPro-Online-Tests
```

### 2. Backend Setup (Laravel + MySQL)

```bash
cd backend
composer install
copy .env.example .env
php artisan key:generate
```

Configure MySQL in `backend/.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=quizpro_db
DB_USERNAME=root
DB_PASSWORD=your_mysql_password
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://localhost:5500,http://127.0.0.1:5500
```

Create the `quizpro_db` database in MySQL, then run migrations and seed the 90 existing questions safely (idempotent — does not delete existing data):

```bash
php artisan migrate
php artisan db:seed --class=QuestionBankSeeder
```

Start the Laravel backend:

```bash
php artisan serve
```

Local Backend API URL: `http://127.0.0.1:8000/api`

### 3. Frontend Setup

From the project root:

```bash
npm install
npm start
```

Local Frontend URL: `http://localhost:3000`

`api-config.js` automatically selects:
- `http://127.0.0.1:8000/api` when running on `localhost` / `127.0.0.1`
- `https://quizpro-backend-eaz2.onrender.com/api` in production

## API Endpoints

### Public Endpoints
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/register` | Register a new student account (rate-limited) |
| POST | `/api/login` | Log in and receive a Sanctum Bearer token (rate-limited) |
| GET | `/api/quizzes` | List published quizzes with `questions_count` and `attempts_count` |
| GET | `/api/quizzes/{id}` | Get quiz details, questions, and answer options (`is_correct` hidden) |
| GET | `/api/leaderboard` | Top 10 student leaderboard (optional `?subject=` & `?level=`, no emails exposed) |

### Authenticated Student Endpoints (`Authorization: Bearer <token>`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/logout` | Revoke current Sanctum token |
| GET | `/api/student/profile` | Get authenticated user profile |
| GET | `/api/user` | Get authenticated user |
| POST | `/api/quizzes/{id}/start` | Start a quiz attempt or resume active attempt without resetting timer |
| POST | `/api/attempts/{id}/answers` | Auto-save an answer while the attempt is active and not expired |
| POST | `/api/attempts/{id}/submit` | Submit attempt; enforces server-side expiry and grades using question marks |
| GET | `/api/attempts` | List the authenticated student's completed attempts |
| GET | `/api/attempts/{id}` | Get attempt summary & full answer review (owner only) |

### Admin Endpoints (`Authorization: Bearer <token>` + `role = admin`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/dashboard` | Summary statistics |
| GET | `/api/admin/students` | Registered students with last login & attempt count |
| GET | `/api/admin/logins` | Student login history |
| GET | `/api/admin/activities` | Student quiz attempts with marks, percentage & status |
| POST | `/api/admin/quizzes` | Create a new quiz with questions & answers |
| DELETE | `/api/admin/quizzes/{id}` | Delete a quiz and its related records |

## Testing

Run the automated PHPUnit feature test suite (uses isolated SQLite in-memory database):

```bash
cd backend
php artisan test
```

Tests cover:
- Published quiz listing, counts, and hiding `is_correct`
- Idempotent seeding of all 9 quizzes / 90 questions / 360 answers
- Student registration, login, starting a quiz, submitting, grading, and result review
- Resuming active attempts on refresh without resetting the server timer
- Auto-saving answers and rejecting post-expiry edits (grading only pre-expiry saved answers)
- Duplicate submission protection (`409`) and cross-student privacy (`404`)
- Weighted question marks, leaderboard aggregation, subject/level filters, tie ranking (`1, 1, 3`), and email privacy
- Admin authorization (`401` unauthenticated, `403` student) and CRUD endpoints
- Invalid auth & validation HTTP status codes (`401`, `422`)

## Deployment (Render)

### Backend Service (Docker Web Service)
- Root Directory: `backend`
- Runtime: Docker (`backend/Dockerfile`)
- Startup runs `php artisan migrate --force`, `php artisan db:seed --class=QuestionBankSeeder --force`, and Apache on `$PORT`.
- Live Backend API: `https://quizpro-backend-eaz2.onrender.com/api`
- Required Render Environment Variables:
  - `APP_ENV=production`
  - `APP_DEBUG=false`
  - `APP_KEY=<generated key>`
  - `APP_URL=https://quizpro-backend-eaz2.onrender.com`
  - `DB_CONNECTION=pgsql`
  - `DB_URL=<Render PostgreSQL connection string>` (or `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`)
  - `CORS_ALLOWED_ORIGINS=https://<your-frontend-url>`

### Frontend Service
- Root Directory: repository root
- Build command: `npm install`
- Start command: `npm start`
- Set `CORS_ALLOWED_ORIGINS` on the backend to match the exact frontend origin URL.

> **Security Note:** Never commit `.env` files, database passwords, API keys, or `APP_KEY` values to Git.

## Demo Walkthrough

1. Open the login page and register a new student account (or sign in as an existing student).
2. On the **Student Dashboard**, choose a subject (e.g., **General Knowledge**) and start **Beginner**.
3. Select answers and refresh the page mid-quiz — verify the server timer continues and saved answers remain selected.
4. Submit the quiz (or let the timer reach `00:00` to verify auto-submission).
5. Review your score, marks, pass/fail status, and question-by-question answer review on the **Result** page.
6. Check **My Results** (click any attempt to re-open its review) and **Leaderboard** (test **Overall**, **By Subject**, and **By Level** filters).
7. Sign in with an **Admin** account to view dashboard statistics, registered students, login history, quiz activities, and create/delete quizzes.
