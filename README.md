# QuizPro Online Tests

A full-stack online quiz application developed as part of the Cynaris Full Stack Development Internship.

## Project Overview

QuizPro is an online examination platform where students can register, log in, attempt timed quizzes, view scores, review correct answers, and check leaderboard rankings.

Administrators can create and manage quizzes.

## Features

### Student Module
- Student registration and login
- View available quizzes
- Attempt timed MCQ quizzes
- Automatic quiz submission when time expires
- View scores and results
- Review submitted answers with correct answers
- View top 10 leaderboard

### Admin Module
- Admin dashboard
- Create quizzes with multiple-choice questions
- Delete quizzes
- View student information
- View login history and activities
- View leaderboard

## Technologies Used
- HTML
- CSS
- JavaScript
- PHP
- Laravel
- MySQL
- Laravel Sanctum
- Postman

## Local Setup

### Backend

```bash
cd backend
composer install
```

Configure your `.env` file with your MySQL database details.

```bash
php artisan key:generate
php artisan migrate
php artisan serve
```

Backend API: `http://127.0.0.1:8000/api`

### Frontend

Open the frontend folder in Visual Studio Code and run the frontend using Live Server or your configured local server.

## Week 3 Acceptance Criteria

| Requirement | Status |
|---|---|
| Score stored in database | Completed |
| Review mode shows correct answers | Completed |
| Leaderboard functional | Completed |

## Testing
- Verified quiz score storage.
- Tested answer review functionality.
- Tested leaderboard display.
- Tested admin quiz creation and deletion.

## Repository

GitHub: https://github.com/gunashree162206-hash/QuizPro-Online-Tests

## Demo

Demo video: To be added.

## Internship

Cynaris Solutions  
Full Stack Development Intern  
Project: QuizPro Online Tests
