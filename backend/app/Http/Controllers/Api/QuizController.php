<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Quiz;
use Illuminate\Http\JsonResponse;

class QuizController extends Controller
{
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
}