<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class QuizSubmissionController extends Controller
{
    public function submit(Request $request, $id)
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
                    'message' => 'Quiz attempt not found'
                ], 404);
            }

            if ($attempt->status !== 'in_progress') {
                return response()->json([
                    'success' => false,
                    'message' => 'Quiz already submitted'
                ], 409);
            }

            $expired = now()->greaterThanOrEqualTo(
                Carbon::parse($attempt->expires_at)
            );

            $score = 0;
            $correctCount = 0;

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
                        'message' => 'Invalid question or answer'
                    ], 422);
                }
            }

            $totalQuestions = DB::table('questions')
                ->where('quiz_id', $attempt->quiz_id)
                ->count();

            $totalMarks = (int) DB::table('questions')
                ->where('quiz_id', $attempt->quiz_id)
                ->sum('marks');

            if (!$expired) {
                foreach ($request->answers as $item) {

                    $question = DB::table('questions')
                        ->where('id', $item['question_id'])
                        ->first();

                    $answer = DB::table('answers')
                        ->where('id', $item['answer_id'])
                        ->first();

                    if ($answer->is_correct) {
                        $score += (int) $question->marks;
                        $correctCount++;
                    }

                    DB::table('user_answers')->insert([
                        'quiz_attempt_id' => $attempt->id,
                        'question_id' => $item['question_id'],
                        'answer_id' => $item['answer_id'],
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }

            $submittedAt = now();
            $status = $expired ? 'expired' : 'submitted';
            $percentage = $totalMarks > 0 ? (int) round(($score / $totalMarks) * 100) : 0;
            $answeredCount = $expired ? 0 : count($request->answers);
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

            return response()->json([
                'success' => true,
                'message' => $expired
                    ? 'Time expired. Quiz closed.'
                    : 'Quiz submitted successfully',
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
            ]);
        });
    }
}