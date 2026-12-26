<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\QuizController;
use App\Http\Controllers\Api\AdminQuizController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\QuizAttemptController;
use App\Http\Controllers\Api\AdminStudentController;
use App\Http\Controllers\QuizSubmissionController;

// ==========================================
// STUDENT AUTHENTICATION
// ==========================================

Route::middleware('throttle:30,1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

// ==========================================
// PUBLIC QUIZ APIs
// ==========================================

Route::get('/quizzes', [QuizController::class, 'index']);
Route::get('/quizzes/{id}', [QuizController::class, 'show']);

// ==========================================
// PUBLIC LEADERBOARD
// ==========================================

Route::get('/leaderboard', [QuizAttemptController::class, 'leaderboard']);

// ==========================================
// AUTHENTICATED STUDENT APIs
// ==========================================

Route::middleware('auth:sanctum')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/student/profile', [AuthController::class, 'profile']);

    Route::post('/quizzes/{id}/start', [QuizController::class, 'start']);

    Route::post('/attempts/{id}/answers', [QuizSubmissionController::class, 'saveAnswer']);

    Route::post('/attempts/{id}/submit', [QuizSubmissionController::class, 'submit']);

    Route::get('/attempts', [QuizAttemptController::class, 'index']);

    Route::get('/attempts/{id}', [QuizAttemptController::class, 'show']);
});

// ==========================================
// CURRENT USER
// ==========================================

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// ==========================================
// ADMIN APIs
// ==========================================

Route::middleware(['auth:sanctum', 'admin'])->group(function () {

    // LIST ALL QUIZZES (INCLUDING DRAFTS)
    Route::get('/admin/quizzes', [AdminQuizController::class, 'index']);

    // CREATE QUIZ
    Route::post('/admin/quizzes', [AdminQuizController::class, 'store']);

    // UPDATE QUIZ
    Route::put('/admin/quizzes/{id}', [AdminQuizController::class, 'update']);

    // PUBLISH / UNPUBLISH QUIZ
    Route::patch('/admin/quizzes/{id}/publish', [AdminQuizController::class, 'publish']);

    // DELETE QUIZ
    Route::delete('/admin/quizzes/{id}', [AdminQuizController::class, 'destroy']);

    // ADMIN DASHBOARD SUMMARY
    Route::get('/admin/dashboard', [AdminStudentController::class, 'dashboard']);

    // REGISTERED STUDENTS
    Route::get('/admin/students', [AdminStudentController::class, 'students']);

    // STUDENT LOGIN HISTORY
    Route::get('/admin/logins', [AdminStudentController::class, 'logins']);

    // STUDENT QUIZ ACTIVITIES
    Route::get('/admin/activities', [AdminStudentController::class, 'activities']);
});
