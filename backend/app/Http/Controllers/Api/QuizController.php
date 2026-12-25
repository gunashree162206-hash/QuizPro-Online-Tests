<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Controllers\QuizSubmissionController;
use App\Models\Quiz;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class QuizController extends Controller
{
    // GET ALL PUBLISHED QUIZZES
    public function index(): JsonResponse
    {
        $quizzes = Quiz::where('is_published', true)
            ->select('id', 'title', 'description', 'duration_minutes', 'total_marks', 'is_published')
            ->withCount(['questions', 'attempts'])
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
                        ->orderBy('id')
                        ->with([
                            'answers' => function ($answerQuery) {
                                $answerQuery->select('id', 'question_id', 'answer_text')
                                    ->orderBy('id');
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

    // START OR RESUME QUIZ ATTEMPT
    public function start(Request $request, int $id): JsonResponse
    {
        $quiz = Quiz::where('is_published', true)->find($id);

        if (!$quiz) {
            return response()->json([
                'success' => false,
                'message' => 'Quiz not found.',
            ], 404);
        }

        $totalMarks = (int) DB::table('questions')
            ->where('quiz_id', $quiz->id)
            ->sum('marks');

        if ($totalMarks <= 0) {
            $totalMarks = (int) $quiz->total_marks;
        }

        $userId = $request->user()->id;

        return DB::transaction(function () use ($quiz, $userId, $totalMarks) {
            $now = now();

            $activeAttempt = DB::table('quiz_attempts')
                ->where('quiz_id', $quiz->id)
                ->where('user_id', $userId)
                ->where('status', 'in_progress')
                ->orderByDesc('id')
                ->lockForUpdate()
                ->first();

            if ($activeAttempt) {
                $expiresAt = Carbon::parse($activeAttempt->expires_at);

                if ($now->lessThan($expiresAt)) {
                    $savedAnswers = DB::table('user_answers')
                        ->where('quiz_attempt_id', $activeAttempt->id)
                        ->pluck('answer_id', 'question_id')
                        ->map(fn ($answerId) => (int) $answerId)
                        ->all();

                    return response()->json([
                        'success' => true,
                        'message' => 'Resuming your active quiz attempt.',
                        'data' => [
                            'attempt_id' => $activeAttempt->id,
                            'quiz_id' => $quiz->id,
                            'quiz_title' => $quiz->title,
                            'duration_minutes' => $quiz->duration_minutes,
                            'total_marks' => $totalMarks,
                            'server_now' => $now->toIso8601String(),
                            'remaining_seconds' => max(0, (int) $now->diffInSeconds($expiresAt, false)),
                            'started_at' => Carbon::parse($activeAttempt->started_at)->toIso8601String(),
                            'expires_at' => $expiresAt->toIso8601String(),
                            'resumed' => true,
                            'saved_answers' => $savedAnswers,
                        ],
                    ], 200);
                }

                // Close stale expired attempt cleanly before starting a fresh attempt
                QuizSubmissionController::finalizeAttempt($activeAttempt, true);
            }

            $expiresAt = $now->copy()->addMinutes($quiz->duration_minutes);

            $attemptId = DB::table('quiz_attempts')->insertGetId([
                'quiz_id' => $quiz->id,
                'user_id' => $userId,
                'started_at' => $now,
                'expires_at' => $expiresAt,
                'score' => 0,
                'status' => 'in_progress',
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Quiz started successfully.',
                'data' => [
                    'attempt_id' => $attemptId,
                    'quiz_id' => $quiz->id,
                    'quiz_title' => $quiz->title,
                    'duration_minutes' => $quiz->duration_minutes,
                    'total_marks' => $totalMarks,
                    'server_now' => $now->toIso8601String(),
                    'remaining_seconds' => max(0, (int) $now->diffInSeconds($expiresAt, false)),
                    'started_at' => $now->toIso8601String(),
                    'expires_at' => $expiresAt->toIso8601String(),
                    'resumed' => false,
                    'saved_answers' => (object) [],
                ],
            ], 201);
        });
    }
}
