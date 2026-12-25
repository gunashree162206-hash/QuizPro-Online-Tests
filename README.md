# QuizPro Online Tests

A full-stack online examination and quiz management platform developed as part of the Cynaris Full Stack Development Internship.

## Project Overview

QuizPro Online Tests is a web-based examination platform that allows students to take multiple-choice quizzes, complete timed assessments, view scores, review answers and compare their performance through a leaderboard.

Administrators can manage quizzes and monitor student activities through an admin dashboard.

## Key Features

### Student Module
- Student registration and login
- Secure authentication using Laravel Sanctum
- View available quizzes
- Subject-wise and difficulty-based quizzes
- Timed multiple-choice examinations
- Countdown timer and automatic submission on timeout
- Automatic score calculation
- Score storage in the database
- Review selected answers and correct answers
- Top 10 student leaderboard

### Admin Module
- Admin authentication
- Admin dashboard
- Create and manage quizzes
- Add multiple-choice questions and answers
- Publish and delete quizzes
- View student information
- View student activities and login history
- View leaderboard information

## Technologies Used

| Category | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | PHP, Laravel |
| Database | PostgreSQL (production), MySQL (local, if configured) |
| Authentication | Laravel Sanctum |
| API | REST API |
| Testing | Postman, Laravel Tests |
| Version Control | Git, GitHub |
| Deployment | Render / Railway (verify current hosting) |

## Project Structure

```text
QuizPro-Online-Tests/
│
├── backend/
│   ├── app/
│   ├── routes/
│   ├── database/
│   ├── tests/
│   └── ...
│
├── admin/
├── student/
├── quiz/
├── index.html
├── login.html
├── README.md
└── ...
```

## Installation and Local Setup

### 1. Clone the Repository

```bash
git clone https://github.com/gunashree162206-hash/QuizPro-Online-Tests.git
cd QuizPro-Online-Tests
```

### 2. Backend Setup

```bash
cd backend
composer install
```

Create your environment file:

```bash
copy .env.example .env
```

Configure your local database in `.env`.

Example MySQL configuration:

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
php artisan key:generate
```

Run database migrations:

```bash
php artisan migrate
```

Start the Laravel server:

```bash
php artisan serve
```

Backend API:

`http://127.0.0.1:8000/api`

### 3. Frontend Setup

Open the project folder in Visual Studio Code.

Run the frontend using Live Server or your configured local development server.

Make sure the API configuration points to the correct backend URL.

## API Functionalities

The Laravel
