<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class LeaderboardImportController extends Controller
{
    public function import(Request $request)
    {
        $token = getenv('LEADERBOARD_IMPORT_TOKEN');

        if (!$token || !hash_equals($token, (string) $request->header('X-Import-Token'))) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 401);
        }

        $data = $request->all();

        if (!isset($data['users'], $data['attempts'])) {
            return response()->json(['success' => false, 'message' => 'Invalid data'], 422);
        }

        try {
            $result = DB::transaction(function () use ($data) {
                $userMap = [];
                $usersCreated = 0;
                $attemptsImported = 0;
                $attemptsSkipped = 0;

                foreach ($data['users'] as $user) {
                    $existing = DB::table('users')->where('email', $user['email'])->first();

                    if ($existing) {
                        $liveUserId = $existing->id;
                    } else {
                        $liveUserId = DB::table('users')->insertGetId([
                            'name' => $user['name'],
                            'email' => $user['email'],
                            'password' => Hash::make(Str::random(48)),
                            'role' => 'student',
                            'college' => $user['college'] ?? null,
                            'place' => $user['place'] ?? null,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                        $usersCreated++;
                    }

                    $userMap[$user['id']] = $liveUserId;
                }

                $quizMap = [3 => 1, 4 => 2];

                foreach ($data['attempts'] as $attempt) {
                    if (!isset($quizMap[$attempt['quiz_id']], $userMap[$attempt['user_id']])) {
                        continue;
                    }

                    $liveQuizId = $quizMap[$attempt['quiz_id']];
                    $liveUserId = $userMap[$attempt['user_id']];

                    $duplicate = DB::table('quiz_attempts')
                        ->where('user_id', $liveUserId)
                        ->where('quiz_id', $liveQuizId)
                        ->where('submitted_at', $attempt['submitted_at'])
                        ->exists();

                    if ($duplicate) {
                        $attemptsSkipped++;
                        continue;
                    }

                    $answerRows = [];

                    foreach ($attempt['answers'] as $answer) {
                        $question = DB::table('questions')
                            ->where('quiz_id', $liveQuizId)
                            ->where('question_text', $answer['question_text'])
                            ->first();

                        if (!$question) {
                            throw new \RuntimeException('Question not found: ' . $answer['question_text']);
                        }

                        $liveAnswer = DB::table('answers')
                            ->where('question_id', $question->id)
                            ->where('answer_text', $answer['answer_text'])
                            ->first();

                        if (!$liveAnswer) {
                            throw new \RuntimeException('Answer not found: ' . $answer['answer_text']);
                        }

                        $answerRows[] = [
                            'question_id' => $question->id,
                            'answer_id' => $liveAnswer->id,
                        ];
                    }

                    $attemptId = DB::table('quiz_attempts')->insertGetId([
                        'quiz_id' => $liveQuizId,
                        'user_id' => $liveUserId,
                        'started_at' => $attempt['started_at'],
                        'expires_at' => $attempt['expires_at'],
                        'submitted_at' => $attempt['submitted_at'],
                        'score' => $attempt['score'],
                        'status' => 'submitted',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);

                    foreach ($answerRows as $answerRow) {
                        DB::table('user_answers')->insert([
                            'quiz_attempt_id' => $attemptId,
                            'question_id' => $answerRow['question_id'],
                            'answer_id' => $answerRow['answer_id'],
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                    }

                    $attemptsImported++;
                }

                return compact('usersCreated', 'attemptsImported', 'attemptsSkipped');
            });

            return response()->json(['success' => true, 'data' => $result]);

        } catch (\Throwable $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }
    }
}
