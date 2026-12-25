<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class QuizSubmissionController extends Controller
{
    /**
     * Save or update a single answer while an attempt is active and not expired.
     * Ensures refreshing or timing out preserves answers chosen before expiry.
     */
    public function saveAnswer(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'question_id' => 'required|integer',
            'answer_id' => 'required|integer',
        ]);

        return DB::transaction(function () use ($request, $id, $validated) {
            $attempt = DB::table('quiz_attempts')
                ->where('id', $id)
                ->where('user_id', $request->user()->id)
                ->lockForUpdate()
                ->first();

            if (!$attempt) {
                return response()->json([
                    'success' => false,
                    'message' => 'Quiz attempt not found.',
                ], 404);
            }

            if ($attempt->status !== 'in_progress') {
                return response()->json([
                    'success' => false,
                    'message' => 'Quiz already submitted.',
                ], 409);
            }

            if (now()->greaterThanOrEqualTo(Carbon::parse($attempt->expires_at))) {
                $summary = self::finalizeAttempt($attempt, true);

                return response()->json([
                    'success' => false,
                    'message' => 'Time expired. Your quiz has been automatically closed.',
                    'status' => 'expired',
                    'data' => $summary,
                ], 409);
            }

            $question = DB::table('questions')
                ->where('id', $validated['question_id'])
                ->where('quiz_id', $attempt->quiz_id)
                ->first();

            $answer = DB::table('answers')
                ->where('id', $validated['answer_id'])
                ->where('question_id', $validated['question_id'])
                ->first();

            if (!$question || !$answer) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid question or answer.',
                ], 422);
            }

            $now = now();

            DB::table('user_answers')->updateOrInsert(
                [
                    'quiz_attempt_id' => $attempt->id,
                    'question_id' => $validated['question_id'],
                ],
                [
                    'answer_id' => $validated['answer_id'],
                    'updated_at' => $now,
                    'created_at' => $now,
                ]
            );

            return response()->json([
                'success' => true,
                'message' => 'Answer saved.',
                'data' => [
                    'attempt_id' => $attempt->id,
                    'question_id' => (int) $validated['question_id'],
                    'answer_id' => (int) $validated['answer_id'],
                    'server_now' => $now->toIso8601String(),
                    'expires_at' => Carbon::parse($attempt->expires_at)->toIso8601String(),
                ],
            ]);
        });
    }

    /**
     * Submit an attempt. If the server-side timer has already expired, no new
     * answers from the request are accepted; only answers saved prior to expiry
     * are scored and the attempt is closed as 'expired'.
     */
    public function submit(Request $request, $id): JsonResponse
    {
        $request->validate([
            'answers' => 'present|array',
            'answers.*.question_id' => 'required|integer|distinct',
            'answers.*.answer_id' => 'required|integer',
        ]);

        return DB::transaction(function () use ($request, $id) {
            $attempt = DB::table('quiz_attempts')
                ->where('id', $id)
                ->where('user_id', $request->user()->id)
                ->lockForUpdate()
                ->first();

            if (!$attempt) {
                return response()->json([
                    'success' => false,
                    'message' => 'Quiz attempt not found.',
                ], 404);
            }

            if ($attempt->status !== 'in_progress') {
                return response()->json([
                    'success' => false,
                    'message' => 'Quiz already submitted.',
                ], 409);
            }

            $expired = now()->greaterThanOrEqualTo(
                Carbon::parse($attempt->expires_at)
            );

            foreach ($request->answers as $item) {
                $question = DB::table('questions')
                    ->where('id', $item['question_id'])
                    ->where('quiz_id', $attempt->quiz_id)
                    ->first();

                $answer = DB::table('answers')
                    ->where('id', $item['answer_id'])
                    ->where('question_id', $item['question_id'])
                    ->first();

                if (!$question || !$answer) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Invalid question or answer.',
                    ], 422);
                }
            }

            if (!$expired) {
                $now = now();

                foreach ($request->answers as $item) {
                    DB::table('user_answers')->updateOrInsert(
                        [
                            'quiz_attempt_id' => $attempt->id,
                            'question_id' => $item['question_id'],
                        ],
                        [
                            'answer_id' => $item['answer_id'],
                            'updated_at' => $now,
                            'created_at' => $now,
                        ]
                    );
                }
            }

            $summary = self::finalizeAttempt($attempt, $expired);

            return response()->json([
                'success' => true,
                'message' => $expired
                    ? 'Time expired. Quiz closed.'
                    : 'Quiz submitted successfully',
                ...$summary,
            ]);
        });
    }

    /**
     * Authoritatively compute and persist score/status for an attempt using
     * only answers stored in user_answers and question marks from questions.
     * Caller should hold a row lock inside a DB transaction.
     */
    public static function finalizeAttempt(object $attempt, bool $expired): array
    {
        $questions = DB::table('questions')
            ->where('quiz_id', $attempt->quiz_id)
            ->get(['id', 'marks']);

        $totalQuestions = $questions->count();
        $totalMarks = (int) $questions->sum('marks');

        if ($totalMarks <= 0) {
            $quiz = DB::table('quizzes')->where('id', $attempt->quiz_id)->first(['total_marks']);
            $totalMarks = (int) ($quiz->total_marks ?? 0);
        }

        $questionMarks = $questions->pluck('marks', 'id');

        $savedAnswers = DB::table('user_answers')
            ->join('answers', 'user_answers.answer_id', '=', 'answers.id')
            ->where('user_answers.quiz_attempt_id', $attempt->id)
            ->get([
                'user_answers.question_id',
                'answers.is_correct',
            ]);

        $score = 0;
        $correctCount = 0;
        $answeredCount = $savedAnswers->count();

        foreach ($savedAnswers as $row) {
            if ($row->is_correct) {
                $score += (int) ($questionMarks[$row->question_id] ?? 0);
                $correctCount++;
            }
        }

        $submittedAt = now();
        $status = $expired ? 'expired' : 'submitted';
        $percentage = $totalMarks > 0 ? (int) round(($score / $totalMarks) * 100) : 0;
        $unansweredCount = max(0, $totalQuestions - $answeredCount);
        $wrongCount = max(0, $answeredCount - $correctCount);
        $passed = $percentage >= 60;

        DB::table('quiz_attempts')
            ->where('id', $attempt->id)
            ->update([
                'score' => $score,
                'submitted_at' => $submittedAt,
                'status' => $status,
                'updated_at' => $submittedAt,
            ]);

        return [
            'attempt_id' => $attempt->id,
            'score' => $score,
            'total_marks' => $totalMarks,
            'total_questions' => $totalQuestions,
            'correct_count' => $correctCount,
            'wrong_count' => $wrongCount,
            'unanswered_count' => $unansweredCount,
            'percentage' => $percentage,
            'passed' => $passed,
            'status' => $status,
            'submitted_at' => $submittedAt->toIso8601String(),
        ];
    }
}
