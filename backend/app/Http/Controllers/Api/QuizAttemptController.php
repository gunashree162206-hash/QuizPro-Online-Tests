<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Controllers\QuizSubmissionController;
use App\Models\QuizAttempt;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class QuizAttemptController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $rawAttempts = QuizAttempt::with('quiz:id,title,duration_minutes,total_marks')
            ->where('user_id', $user->id)
            ->whereIn('status', ['submitted', 'expired'])
            ->orderByDesc('submitted_at')
            ->orderByDesc('id')
            ->get();

        $quizIds = $rawAttempts->pluck('quiz_id')->unique()->values();
        $attemptIds = $rawAttempts->pluck('id')->values();

        $questionCounts = $quizIds->isEmpty()
            ? collect()
            : DB::table('questions')
                ->whereIn('quiz_id', $quizIds)
                ->select('quiz_id', DB::raw('COUNT(*) as total_questions'), DB::raw('COALESCE(SUM(marks), 0) as total_marks'))
                ->groupBy('quiz_id')
                ->get()
                ->keyBy('quiz_id');

        $correctCounts = $attemptIds->isEmpty()
            ? collect()
            : DB::table('user_answers')
                ->join('answers', 'user_answers.answer_id', '=', 'answers.id')
                ->whereIn('user_answers.quiz_attempt_id', $attemptIds)
                ->where('answers.is_correct', true)
                ->select('user_answers.quiz_attempt_id', DB::raw('COUNT(*) as correct_count'))
                ->groupBy('user_answers.quiz_attempt_id')
                ->pluck('correct_count', 'user_answers.quiz_attempt_id');

        $attempts = $rawAttempts->map(function (QuizAttempt $attempt) use ($user, $questionCounts, $correctCounts) {
            $quizTitle = $attempt->quiz?->title ?? 'Quiz';
            [$subject, $levelName] = $this->splitTitle($quizTitle);

            $stats = $questionCounts->get($attempt->quiz_id);
            $totalMarks = (int) ($stats->total_marks ?? 0);

            if ($totalMarks <= 0) {
                $totalMarks = (int) ($attempt->quiz?->total_marks ?? 0);
            }

            $totalQuestions = (int) ($stats->total_questions ?? 0);
            $correctCount = (int) ($correctCounts->get($attempt->id) ?? 0);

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
            'quiz.questions' => function ($query) {
                $query->orderBy('id')->with([
                    'answers' => function ($answerQuery) {
                        $answerQuery->orderBy('id');
                    },
                ]);
            },
            'userAnswers',
        ])
            ->where('id', $id)
            ->where('user_id', $request->user()->id)
            ->first();

        if (!$attempt || !$attempt->quiz) {
            return response()->json([
                'success' => false,
                'message' => 'Quiz attempt not found.',
            ], 404);
        }

        // Auto-finalize if timer expired while still marked in_progress
        if ($attempt->status === 'in_progress') {
            if (now()->greaterThanOrEqualTo(Carbon::parse($attempt->expires_at))) {
                DB::transaction(function () use ($id) {
                    $locked = DB::table('quiz_attempts')->where('id', $id)->lockForUpdate()->first();
                    if ($locked && $locked->status === 'in_progress') {
                        QuizSubmissionController::finalizeAttempt($locked, true);
                    }
                });

                $attempt->refresh();
                $attempt->load(['userAnswers']);
            } else {
                return response()->json([
                    'success' => false,
                    'message' => 'Quiz attempt is still in progress.',
                ], 409);
            }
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

            $correctAnswer = $question->answers->firstWhere('is_correct', true);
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

        if ($totalMarks <= 0) {
            $totalMarks = (int) ($attempt->quiz->total_marks ?? 0);
        }

        $totalQuestions = count($review);
        $wrongCount = max(0, $totalQuestions - $correctCount - $unansweredCount);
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

    /**
     * Public leaderboard. Supports optional ?subject= and ?level= filters.
     * Uses real database records, aggregates per student accurately, assigns
     * consistent competition ranks for ties (1, 1, 3), and never exposes email.
     */
    public function leaderboard(Request $request): JsonResponse
    {
        $subjectFilter = trim((string) $request->query('subject', ''));
        $levelFilter = strtolower(trim((string) $request->query('level', '')));

        if (strtolower($subjectFilter) === 'all') {
            $subjectFilter = '';
        }

        if ($levelFilter === 'all') {
            $levelFilter = '';
        }

        $attempts = QuizAttempt::with(['quiz:id,title', 'user:id,name,role'])
            ->whereIn('status', ['submitted', 'expired'])
            ->whereHas('user', fn ($q) => $q->where('role', 'student'))
            ->get()
            ->filter(function (QuizAttempt $attempt) use ($subjectFilter, $levelFilter) {
                if (!$attempt->user) {
                    return false;
                }

                $quizTitle = $attempt->quiz?->title ?? 'Quiz';
                [$subject, $levelName] = $this->splitTitle($quizTitle);

                if ($subjectFilter !== '' && strcasecmp($subject, $subjectFilter) !== 0) {
                    return false;
                }

                if ($levelFilter !== '' && strcasecmp($levelName, $levelFilter) !== 0) {
                    return false;
                }

                return true;
            })
            ->values();

        $attemptIds = $attempts->pluck('id');

        $correctCountsByAttempt = $attemptIds->isEmpty()
            ? collect()
            : DB::table('user_answers')
                ->join('answers', 'user_answers.answer_id', '=', 'answers.id')
                ->whereIn('user_answers.quiz_attempt_id', $attemptIds)
                ->where('answers.is_correct', true)
                ->select('user_answers.quiz_attempt_id', DB::raw('COUNT(*) as correct_count'))
                ->groupBy('user_answers.quiz_attempt_id')
                ->pluck('correct_count', 'user_answers.quiz_attempt_id');

        $ranked = $attempts
            ->groupBy('user_id')
            ->map(function ($userAttempts, $userId) use ($correctCountsByAttempt) {
                $user = $userAttempts->first()->user;

                $correctCount = (int) $userAttempts->sum(
                    fn ($item) => (int) ($correctCountsByAttempt->get($item->id) ?? 0)
                );

                // Every correct answer earns 10 points (consistent with QuizPro rules)
                $points = max(0, $correctCount) * 10;

                return [
                    'studentId' => (int) $userId,
                    'studentName' => $user->name,
                    'correctCount' => $correctCount,
                    'attempts' => $userAttempts->count(),
                    'points' => $points,
                ];
            })
            ->filter(fn ($row) => $row['points'] > 0)
            ->sort(function ($a, $b) {
                return ($b['points'] <=> $a['points'])
                    ?: ($b['correctCount'] <=> $a['correctCount'])
                    ?: strcmp(strtolower($a['studentName']), strtolower($b['studentName']))
                    ?: ($a['studentId'] <=> $b['studentId']);
            })
            ->values();

        // Standard competition ranking (ties share rank: 1, 1, 3)
        $previousPoints = null;
        $currentRank = 0;

        $rankedWithPosition = $ranked->map(function ($row, $index) use (&$previousPoints, &$currentRank) {
            if ($previousPoints === null || $row['points'] !== $previousPoints) {
                $currentRank = $index + 1;
                $previousPoints = $row['points'];
            }

            $row['rank'] = $currentRank;

            return $row;
        });

        $currentUser = auth('sanctum')->user();
        $myEntry = $currentUser
            ? $rankedWithPosition->firstWhere('studentId', (int) $currentUser->id)
            : null;

        return response()->json([
            'success' => true,
            'data' => $rankedWithPosition->take(10)->values(),
            'meta' => [
                'subject' => $subjectFilter !== '' ? $subjectFilter : 'all',
                'level' => $levelFilter !== '' ? $levelFilter : 'all',
                'total_ranked' => $rankedWithPosition->count(),
                'my_rank' => $myEntry['rank'] ?? null,
                'my_points' => $myEntry['points'] ?? 0,
            ],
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
