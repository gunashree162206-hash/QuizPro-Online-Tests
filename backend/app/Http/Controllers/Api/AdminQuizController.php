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
