# QuizPro Online Tests

A full-stack online quiz application developed as part of the Cynaris Full Stack Development Internship.

## Project Overview

QuizPro allows students to take online MCQ tests, view their scores, review correct answers and check leaderboard rankings. Administrators can create and manage quizzes.

## Features

### Student
- Student registration and login.
- View available published quizzes.
- Take timed quizzes.
- Submit quizzes and view scores.
- Review selected answers and correct answers.
- View leaderboard rankings and points.

### Admin
- Admin login and dashboard.
- Create quizzes with multiple-choice questions.
- Publish and manage quizzes.
- Delete quizzes.
- View student and leaderboard information.

## Technologies Used

- Frontend: HTML, CSS, JavaScript
- Backend: PHP, Laravel
- Database: MySQL
- API: REST API
- Tools: VS Code, Postman, Git and GitHub

## Project Structure

```text
QuizPro Online Tests/
├── backend/
│   ├── app/
│   ├── database/
│   ├── routes/
│   └── .env.example
├── frontend/
│   ├── admin/
│   ├── student/
│   ├── quiz/
│   ├── login.html
│   ├── login.css
│   └── login.js
└── README.md
```

## Local Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/gunashree162206-hash/QuizPro-Online-Tests.git
cd QuizPro-Online-Tests
```

### 2. Configure Laravel Backend

```bash
cd backend
composer install
```

Copy `.env.example` to `.env` and configure your MySQL database:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=quizpro_db
DB_USERNAME=root
DB_PASSWORD=
```

Generate the application key:

```bash
