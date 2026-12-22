<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Quiz;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class QuizController extends Controller
{
    // GET ALL PUBLISHED QUIZZES
    public function index(): JsonResponse
    {
        $quizzes = Quiz::where('is_published', true)
            ->select('id', 'title', 'description', 'duration_minutes', 'total_marks')
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $quizzes,
        ]);
    }

    // GET SINGLE QUIZ
    public function show(int $id): JsonResponse
    {
        $quiz = Quiz::where('is_published', true)
            ->with([
                'questions' => function ($query) {
                    $query->select('id', 'quiz_id', 'question_text', 'marks')
                        ->with([
                            'answers' => function ($answerQuery) {
                                $answerQuery->select('id', 'question_id', 'answer_text');
                            },
                        ]);
                },
            ])
            ->find($id);

        if (!$quiz) {
            return response()->json([
                'success' => false,
                'message' => 'Quiz not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $quiz,
        ]);
    }

    // START QUIZ ATTEMPT
    public function start(Request $request, int $id): JsonResponse
    {
        $quiz = Quiz::where('is_published', true)->find($id);

        if (!$quiz) {
            return response()->json([
                'success' => false,
                'message' => 'Quiz not found.',
            ], 404);
        }

        $startedAt = now();
        $expiresAt = $startedAt->copy()->addMinutes($quiz->duration_minutes);

        $attemptId = DB::table('quiz_attempts')->insertGetId([
            'quiz_id' => $quiz->id,
            'user_id' => $request->user()->id,
            'started_at' => $startedAt,
            'expires_at' => $expiresAt,
            'score' => 0,
            'status' => 'in_progress',
            'created_at' => $startedAt,
            'updated_at' => $startedAt,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Quiz started successfully.',
            'data' => [
                'attempt_id' => $attemptId,
                'quiz_id' => $quiz->id,
                'quiz_title' => $quiz->title,
                'duration_minutes' => $quiz->duration_minutes,
                'total_marks' => $quiz->total_marks,
                'server_now' => $startedAt->toIso8601String(),
                'remaining_seconds' => max(0, (int) $startedAt->diffInSeconds($expiresAt, false)),
                'started_at' => $startedAt->toIso8601String(),
                'expires_at' => $expiresAt->toIso8601String(),
            ],
        ], 201);
    }
}