
# QuizPro Online Tests

QuizPro is an online quiz management system developed using Laravel, PHP and MySQL.

## Technologies Used

- PHP 8.3
- Laravel 13
- MySQL
- REST API
- PHPUnit

## Features

- Retrieve published quizzes.
- View quiz details.
- Display questions and answer options.
- Admin API for quiz creation.
- Store quiz information in the database.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/quizzes` | Retrieve published quizzes |
| GET | `/api/quizzes/{id}` | Retrieve quiz details, questions and answers |
| POST | `/api/admin/quizzes` | Create a quiz (admin authentication required) |

## Running the Backend

1. Install dependencies:

   `composer install`

2. Configure database credentials in `.env`.

3. Run migrations:

   `php artisan migrate`

4. Start the development server:

   `php artisan serve`

Backend URL: `http://127.0.0.1:8000`

## Running Tests

Run all tests:

`php artisan test`

Run QuizPro API tests:

`php artisan test --filter=QuizApiTest`

## API Testing Results

- Published quiz listing endpoint: Passed.
- Quiz details endpoint: Passed.
- Existing Laravel tests: Passed.

## Database

Quiz information is stored in MySQL. Automated feature tests use an isolated SQLite in-memory database.

## Project

**Project Name:** QuizPro Online Tests

**Internship:** Full Stack Development

**Backend Framework:** Laravel
