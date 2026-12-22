<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\QuizAttempt;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class QuizAttemptController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $attempts = QuizAttempt::with('quiz:id,title,duration_minutes,total_marks')
            ->where('user_id', $user->id)
            ->whereIn('status', ['submitted', 'expired'])
            ->orderByDesc('submitted_at')
            ->orderByDesc('id')
            ->get()
            ->map(function (QuizAttempt $attempt) use ($user) {
                $quizTitle = $attempt->quiz?->title ?? 'Quiz';

                [$subject, $levelName] = $this->splitTitle($quizTitle);

                $totalMarks = (int) ($attempt->quiz?->total_marks ?? 0);

                if ($totalMarks <= 0) {
                    $totalMarks = (int) DB::table('questions')
                        ->where('quiz_id', $attempt->quiz_id)
                        ->sum('marks');
                }

                $totalQuestions = (int) DB::table('questions')
                    ->where('quiz_id', $attempt->quiz_id)
                    ->count();

                $correctCount = (int) DB::table('user_answers')
                    ->join('answers', 'user_answers.answer_id', '=', 'answers.id')
                    ->where('user_answers.quiz_attempt_id', $attempt->id)
                    ->where('answers.is_correct', true)
                    ->count();

                $percentage = $totalMarks > 0
                    ? (int) round(($attempt->score / $totalMarks) * 100)
                    : 0;

                return [
                    'attempt_id' => $attempt->id,
                    'quiz_id' => $attempt->quiz_id,
                    'quizTitle' => $quizTitle,
                    'subject' => $subject,
                    'levelId' => strtolower($levelName),
                    'levelName' => $levelName,
                    'studentEmail' => $user->email,
                    'studentName' => $user->name,
                    'score' => $percentage,
                    'raw_score' => (int) $attempt->score,
                    'total_marks' => $totalMarks,
                    'correctCount' => $correctCount,
                    'totalQuestions' => $totalQuestions,
                    'passed' => $percentage >= 60,
                    'status' => $attempt->status,
                    'started_at' => $attempt->started_at?->toIso8601String(),
                    'submitted_at' => $attempt->submitted_at?->toIso8601String(),
                    'date' => ($attempt->submitted_at ?? $attempt->updated_at)?->toIso8601String(),
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $attempts,
        ]);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $attempt = QuizAttempt::with([
            'quiz.questions.answers',
            'userAnswers',
        ])
            ->where('id', $id)
            ->where('user_id', $request->user()->id)
            ->whereIn('status', ['submitted', 'expired'])
            ->first();

        if (!$attempt || !$attempt->quiz) {
            return response()->json([
                'success' => false,
                'message' => 'Quiz attempt not found.',
            ], 404);
        }

        $quizTitle = $attempt->quiz->title;

        [$subject, $levelName] = $this->splitTitle($quizTitle);

        $selectedByQuestion = $attempt->userAnswers->keyBy('question_id');

        $review = [];
        $correctCount = 0;
        $unansweredCount = 0;
        $totalMarks = 0;

        foreach ($attempt->quiz->questions as $question) {
            $totalMarks += (int) $question->marks;

            $correctAnswer = $question->answers
                ->firstWhere('is_correct', true);

            $userAnswerRow = $selectedByQuestion->get($question->id);

            $selectedAnswer = $userAnswerRow
                ? $question->answers->firstWhere('id', $userAnswerRow->answer_id)
                : null;

            $isCorrect = $selectedAnswer !== null
                && $correctAnswer !== null
                && (int) $selectedAnswer->id === (int) $correctAnswer->id;

            if ($selectedAnswer === null) {
                $unansweredCount++;
            } elseif ($isCorrect) {
                $correctCount++;
            }

            $review[] = [
                'question_id' => $question->id,
                'question' => $question->question_text,
                'selected' => $selectedAnswer?->answer_text ?? 'Not answered',
                'correct' => $correctAnswer?->answer_text ?? '',
                'isCorrect' => $isCorrect,
                'marks' => (int) $question->marks,
            ];
        }

        $totalQuestions = count($review);

        $wrongCount = max(
            0,
            $totalQuestions - $correctCount - $unansweredCount
        );

        $percentage = $totalMarks > 0
            ? (int) round(($attempt->score / $totalMarks) * 100)
            : 0;

        return response()->json([
            'success' => true,
            'data' => [
                'attempt_id' => $attempt->id,
                'quiz_id' => $attempt->quiz_id,
                'quizTitle' => $quizTitle,
                'subject' => $subject,
                'levelId' => strtolower($levelName),
                'levelName' => $levelName,
                'score' => $percentage,
                'raw_score' => (int) $attempt->score,
                'total_marks' => $totalMarks,
                'totalQuestions' => $totalQuestions,
                'correctCount' => $correctCount,
                'wrongCount' => $wrongCount,
                'unansweredCount' => $unansweredCount,
                'passed' => $percentage >= 60,
                'status' => $attempt->status,
                'started_at' => $attempt->started_at?->toIso8601String(),
                'expires_at' => $attempt->expires_at?->toIso8601String(),
                'submitted_at' => $attempt->submitted_at?->toIso8601String(),
                'review' => $review,
            ],
        ]);
    }

    public function leaderboard(): JsonResponse
    {
        $rows = QuizAttempt::with(['quiz:id,title', 'user:id,name,email'])
            ->whereIn('status', ['submitted', 'expired'])
            ->get()
            ->filter(fn ($attempt) => $attempt->user !== null)
            ->groupBy('user_id')
            ->map(function ($attempts) {
                $attempt = $attempts->sortByDesc('score')->first();

                $quizTitle = $attempt->quiz?->title ?? 'Quiz';

                [$subject, $levelName] = $this->splitTitle($quizTitle);

                $totalScore = (int) $attempts->sum('score');

                return [
                    'studentEmail' => $attempt->user->email,
                    'studentName' => $attempt->user->name,
                    'subject' => $subject,
                    'levelId' => strtolower($levelName),
                    'correctCount' => (int) $attempts->sum(function ($item) {
                        return DB::table('user_answers')
                            ->join('answers', 'user_answers.answer_id', '=', 'answers.id')
                            ->where('user_answers.quiz_attempt_id', $item->id)
                            ->where('answers.is_correct', true)
                            ->count();
                    }),
                    'points' => max(0, $totalScore) * 10,
                ];
            })
            ->sortByDesc('points')
            ->take(10)
            ->values()
            ->map(function ($row, $index) {
                $row['rank'] = $index + 1;

                return $row;
            });

        return response()->json([
            'success' => true,
            'data' => $rows,
        ]);
    }

    private function splitTitle(string $title): array
    {
        if (str_contains($title, ' - ')) {
            [$subject, $level] = explode(' - ', $title, 2);

            return [
                trim($subject),
                trim($level),
            ];
        }

        return [
            trim($title),
            'General',
        ];
    }
}