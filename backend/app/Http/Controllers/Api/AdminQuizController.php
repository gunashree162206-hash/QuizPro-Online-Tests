<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Quiz;
use App\Models\Question;
use App\Models\Answer;
use App\Models\QuizAttempt;
use App\Models\UserAnswer;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AdminQuizController extends Controller
{
    // LIST ALL QUIZZES (INCLUDING UNPUBLISHED DRAFTS)
    public function index(): JsonResponse
    {
        $quizzes = Quiz::select('id', 'title', 'description', 'duration_minutes', 'total_marks', 'is_published', 'created_at', 'updated_at')
            ->withCount(['questions', 'attempts'])
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $quizzes,
        ]);
    }

    // CREATE QUIZ
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'duration_minutes' => ['required', 'integer', 'min:1', 'max:180'],
            'total_marks' => ['required', 'integer', 'min:1'],
            'questions' => ['required', 'array', 'min:1'],
            'questions.*.question_text' => ['required', 'string'],
            'questions.*.marks' => ['required', 'integer', 'min:1'],
            'questions.*.answers' => ['required', 'array', 'size:4'],
            'questions.*.answers.*.answer_text' => ['required', 'string'],
            'questions.*.answers.*.is_correct' => ['required', 'boolean'],
        ]);

        foreach ($validated['questions'] as $index => $questionData) {
            $correctCount = collect($questionData['answers'])
                ->filter(fn ($answer) => filter_var(
                    $answer['is_correct'],
                    FILTER_VALIDATE_BOOLEAN
                ))
                ->count();

            if ($correctCount !== 1) {
                throw ValidationException::withMessages([
                    "questions.$index.answers" =>
                        'Each question must have exactly one correct answer.',
                ]);
            }
        }

        $computedTotalMarks = collect($validated['questions'])
            ->sum(fn ($q) => (int) $q['marks']);

        $quiz = DB::transaction(function () use ($validated, $computedTotalMarks) {
            $quiz = Quiz::create([
                'title' => $validated['title'],
                'description' => $validated['description'] ?? '',
                'duration_minutes' => $validated['duration_minutes'],
                'total_marks' => $computedTotalMarks,
                'is_published' => true,
            ]);

            foreach ($validated['questions'] as $questionData) {
                $question = $quiz->questions()->create([
                    'question_text' => $questionData['question_text'],
                    'marks' => $questionData['marks'],
                ]);

                foreach ($questionData['answers'] as $answerData) {
                    $question->answers()->create([
                        'answer_text' => $answerData['answer_text'],
                        'is_correct' => $answerData['is_correct'],
                    ]);
                }
            }

            return $quiz;
        });

        return response()->json([
            'success' => true,
            'message' => 'Quiz and questions created successfully.',
            'data' => $quiz->load('questions.answers'),
        ], 201);
    }

    // UPDATE QUIZ DETAILS (PRESERVES EXISTING ATTEMPTS)
    public function update(Request $request, int $id): JsonResponse
    {
        $quiz = Quiz::find($id);

        if (!$quiz) {
            return response()->json([
                'success' => false,
                'message' => 'Quiz not found.',
            ], 404);
        }

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'duration_minutes' => ['sometimes', 'required', 'integer', 'min:1', 'max:180'],
            'is_published' => ['sometimes', 'boolean'],
        ]);

        if (array_key_exists('description', $validated) && $validated['description'] === null) {
            $validated['description'] = '';
        }

        $quiz->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Quiz updated successfully.',
            'data' => $quiz->fresh()->loadCount(['questions', 'attempts']),
        ]);
    }

    // PUBLISH OR UNPUBLISH QUIZ
    public function publish(Request $request, int $id): JsonResponse
    {
        $quiz = Quiz::find($id);

        if (!$quiz) {
            return response()->json([
                'success' => false,
                'message' => 'Quiz not found.',
            ], 404);
        }

        $validated = $request->validate([
            'is_published' => ['required', 'boolean'],
        ]);

        $quiz->update([
            'is_published' => (bool) $validated['is_published'],
        ]);

        return response()->json([
            'success' => true,
            'message' => $quiz->is_published
                ? 'Quiz published successfully.'
                : 'Quiz unpublished successfully.',
            'data' => $quiz->fresh(),
        ]);
    }

    // DELETE QUIZ
    public function destroy(int $id): JsonResponse
    {
        DB::transaction(function () use ($id) {
            $quiz = Quiz::findOrFail($id);

            $attemptIds = QuizAttempt::where('quiz_id', $quiz->id)
                ->pluck('id');

            UserAnswer::whereIn('quiz_attempt_id', $attemptIds)->delete();

            QuizAttempt::where('quiz_id', $quiz->id)->delete();

            $questionIds = Question::where('quiz_id', $quiz->id)
                ->pluck('id');

            Answer::whereIn('question_id', $questionIds)->delete();

            Question::where('quiz_id', $quiz->id)->delete();

            $quiz->delete();
        });

        return response()->json([
            'success' => true,
            'message' => 'Quiz and its related records deleted successfully.',
        ]);
    }
}
