# QuizPro Online Tests

A full-stack online examination and quiz management application developed as part of the Cynaris Full Stack Development Internship.

## Project Overview

QuizPro is an online examination platform where students can register, log in, attempt timed multiple-choice quizzes, view scores, review correct answers and check leaderboard rankings.

Administrators can create and manage quizzes.

## Features

### Student Module
- Student registration and login
- Secure authentication
- View available quizzes
- Attempt timed MCQ quizzes
- Automatic quiz submission when time expires
- View scores and results
- Review selected answers and correct answers
- View top 10 leaderboard rankings

### Admin Module
- Admin login and dashboard
- Create quizzes with multiple-choice questions
- Publish and manage quizzes
- Delete quizzes
- View student information
- View login history and activities
- View leaderboard information

## Technologies Used
- HTML
- CSS
- JavaScript
- PHP
- Laravel
- MySQL
- Laravel Sanctum
- REST API
- Postman
- Git and GitHub

## Installation and Local Setup

### Backend Setup

```bash
cd backend
composer install
```

Create a `.env` file using `.env.example` and configure your local MySQL database.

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

Run migrations:

```bash
php artisan migrate
```

Start the Laravel server:

```bash
php artisan serve
```

Backend API: `http://127.0.0.1:8000/api`

### Frontend Setup

Open the frontend folder in Visual Studio Code and run the application using Live Server or your configured local development server.

Ensure the frontend API configuration points to the correct backend URL.

## API Features
- Student registration and login
- Student profile retrieval
- Quiz listing and details
- Quiz attempt creation
- Quiz submission
- Score calculation and storage
- Answer review
- Admin quiz creation and deletion
- Leaderboard retrieval

## Testing

- Student registration and login
- Admin authentication
- Quiz creation and management
- Quiz listing
- Timed quiz attempts
- Quiz submission
- Score calculation and database storage
- Answer review with correct answers
- Leaderboard functionality

API testing was performed using Postman.

## Week 3 Acceptance Criteria

| Requirement | Status |
|---|---|
| Score stored in database | Completed |
| Review mode displays correct answers | Completed |
| Leaderboard functionality | Completed |

## Week 4 - Final Integration and Deployment

### Deliverables
- Frontend and backend integration
- End-to-end feature testing
- Error handling and empty states
- Student and admin workflow verification
- Backend deployment
- Frontend deployment
- Final project demonstration
- Project documentation and reflection

### Deployment Information

**Backend Hosting:** Railway

**Backend URL:** https://quizpro-online-tests-production.up.railway.app

**Frontend URL:** Pending successful deployment.

Note: Backend database configuration and live API functionality must be verified before considering the deployment complete.

## Project Demonstration

The 2-minute demonstration will cover:

1. Student registration and login
2. Available quizzes
3. Timed quiz attempt and submission
4. Score and answer review
5. Leaderboard
6. Admin dashboard and quiz management

**Demo Video:** To be added.

## Learning Outcomes

- Frontend development using HTML, CSS and JavaScript
- Backend development using PHP and Laravel
- REST API development and integration
- Database design and management
- Authentication using Laravel Sanctum
- API testing using Postman
- Version control using Git and GitHub
- Application deployment and debugging
- Full-stack application development

## Project Repository

GitHub: https://github.com/gunashree162206-hash/QuizPro-Online-Tests

## Internship Details

**Organization:** Cynaris Solutions

**Internship:** Full Stack Development Intern

**Duration:** 1 Month

**Project:** QuizPro Online Tests

**Level:** Beginner

---

Developed as part of the Cynaris Full Stack Development Internship.
