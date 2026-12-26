# QuizPro Online Tests

A full-stack online examination and quiz management platform developed as part of the **Cynaris Full Stack Development Internship**.

## Live Application

- **Frontend:** https://quizpro-frontend.onrender.com
- **Backend API:** https://quizpro-backend-eaz2.onrender.com/api
- **GitHub Repository:** https://github.com/gunashree162206-hash/QuizPro-Online-Tests

## Project Overview

QuizPro Online Tests is an online examination platform that allows students to register, log in securely, attempt subject-based and difficulty-based timed multiple-choice quizzes, receive instant results, review correct answers, track achievements, and compete on a leaderboard.

Administrators can create and manage quizzes, monitor registered students, review login history, inspect quiz activities, and view platform statistics through the Admin Dashboard.

## Features

### Student Module

- Student registration and secure login using Laravel Sanctum authentication.
- Subject-wise and difficulty-based quizzes across 3 subjects and 3 levels:
  - General Knowledge
  - Computer Fundamentals
  - Web Development
- Beginner, Intermediate and Advanced levels.
- Level progression based on quiz performance.
- Server-synchronized countdown timer.
- Timer resumes correctly after page refresh.
- Automatic answer saving during an active quiz.
- Automatic submission when the timer expires.
- Server-side validation of quiz expiry.
- Prevention of duplicate submissions.
- Server-side score calculation.
- Permanent storage of quiz attempts and selected answers.
- Detailed result page showing:
  - Score and percentage
  - Correct and incorrect answers
  - Unanswered questions
  - Pass/fail status
  - Complete answer review
- Top 10 leaderboard.
- Leaderboard filters by subject and difficulty level.
- Competition ranking with tie support.
- Student email addresses are not publicly exposed.

### Admin Module

- Secure role-protected Admin Dashboard.
- Create and delete quizzes.
- Manage quiz questions and answer options.
- View total quizzes and active quizzes.
- View registered students.
- View total attempts and average scores.
- Monitor student registration details.
- View student login history.
- View student quiz activities.
- View leaderboard information.

## Technologies Used

| Category | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Static Server | Node.js, Express 5 |
| Backend | PHP 8.3, Laravel 13 |
| API | REST API |
| Authentication | Laravel Sanctum |
| Local Database | MySQL |
| Production Database | PostgreSQL |
| Testing | PHPUnit, Laravel Feature Tests |
| Version Control | Git, GitHub |
| Deployment | Render |

## Project Structure

```text
QuizPro-Online-Tests/
├── api-config.js
├── login.html
├── login.css
├── login.js
├── server.js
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
│   ├── quiz.js
│   └── result.html
└── backend/
    ├── app/
    │   ├── Http/
    │   │   ├── Controllers/
    │   │   └── Middleware/
    │   └── Models/
    ├── database/
    │   ├── migrations/
    │   └── seeders/
    ├── routes/
    │   └── api.php
    ├── tests/
    │   └── Feature/
    └── Dockerfile
```

## Installation and Local Setup

### 1. Clone the Repository

```bash
git clone https://github.com/gunashree162206-hash/QuizPro-Online-Tests.git
cd QuizPro-Online-Tests
```

### 2. Backend Setup

Navigate to the backend folder:

```bash
cd backend
composer install
copy .env.example .env
php artisan key:generate
```

Configure the MySQL database in the `.env` file:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=quizpro_db
DB_USERNAME=root
DB_PASSWORD=your_mysql_password
```

Create the database and run migrations:

```bash
php artisan migrate
php artisan db:seed --class=QuestionBankSeeder
```

Start the Laravel development server:

```bash
php artisan serve
```

Backend URL:

```text
http://127.0.0.1:8000/api
```

### 3. Frontend Setup

Open another terminal in the project root:

```bash
npm install
npm start
```

Frontend URL:

```text
http://localhost:3000
```

The application automatically uses the local API during local development and the deployed Render API in production.

## API Endpoints

### Public Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/register` | Student registration |
| POST | `/api/login` | Student/admin login |
| GET | `/api/quizzes` | List published quizzes |
| GET | `/api/quizzes/{id}` | Get quiz details and questions |
| GET | `/api/leaderboard` | Display Top 10 leaderboard |

### Student Authentication Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/logout` | Logout and revoke token |
| GET | `/api/student/profile` | Get student profile |
| GET | `/api/user` | Get authenticated user |
| POST | `/api/quizzes/{id}/start` | Start or resume quiz |
| POST | `/api/attempts/{id}/answers` | Save quiz answers |
| POST | `/api/attempts/{id}/submit` | Submit quiz |
| GET | `/api/attempts` | View completed attempts |
| GET | `/api/attempts/{id}` | View result and answer review |

### Admin Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/dashboard` | Dashboard statistics |
| GET | `/api/admin/students` | View registered students |
| GET | `/api/admin/logins` | View login history |
| GET | `/api/admin/activities` | View student quiz activities |
| POST | `/api/admin/quizzes` | Create a quiz |
| DELETE | `/api/admin/quizzes/{id}` | Delete a quiz |

## Testing

Run the Laravel feature test suite:

```bash
cd backend
php artisan test
```

Testing covers:

- Student registration and authentication.
- Published quiz listing.
- Quiz attempt creation and resumption.
- Timer and expiry validation.
- Automatic answer saving.
- Quiz submission and score calculation.
- Result and answer review.
- Duplicate submission prevention.
- Student data privacy.
- Leaderboard ranking and filtering.
- Admin authorization and quiz management.
- API validation and error responses.

## Deployment

QuizPro is deployed using Render.

### Backend Deployment

- Platform: Render
- Service type: Docker Web Service
- Root directory: `backend`
- Runtime: Docker
- Database: PostgreSQL
- Backend URL: https://quizpro-backend-eaz2.onrender.com/api

### Frontend Deployment

- Platform: Render
- Service type: Web Service
- Root directory: Repository root
- Build command: `npm install`
- Start command: `npm start`
- Frontend URL: https://quizpro-frontend.onrender.com

### Production Configuration

The backend uses PostgreSQL in production and MySQL for local development.

Required production environment variables include:

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://quizpro-backend-eaz2.onrender.com
DB_CONNECTION=pgsql
DB_URL=<Render PostgreSQL connection string>
CORS_ALLOWED_ORIGINS=https://quizpro-frontend.onrender.com
```

**Security:** Environment files, database credentials, application keys and API tokens must never be committed to GitHub.

## Demo Walkthrough

1. Open the live QuizPro application.
2. Register a new student account or log in.
3. Open the Student Dashboard.
4. Select a subject and difficulty level.
5. Start a timed quiz.
6. Answer questions and observe the countdown timer.
7. Verify that answers are saved and the timer resumes after refreshing.
8. Submit the quiz or allow the timer to expire.
9. View the result, score and correct answer review.
10. Open My Results and the Top 10 Leaderboard.
11. Log in as an administrator to explore the Admin Dashboard, student records, quiz activities and quiz management.

## Project Outcome

QuizPro Online Tests demonstrates the development of a full-stack web application with secure authentication, REST API integration, database management, timed assessments, automated grading, result analysis, leaderboard functionality, admin management and cloud deployment.

**Developed as part of the Cynaris Full Stack Development Internship.**
