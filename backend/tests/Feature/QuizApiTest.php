<?php

namespace Tests\Feature;

use App\Models\Answer;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\User;
use Database\Seeders\QuestionBankSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class QuizApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_published_quizzes_can_be_listed(): void
    {
        Quiz::create([
            'title' => 'Test Quiz',
            'description' => 'API testing',
            'duration_minutes' => 10,
            'total_marks' => 10,
            'is_published' => true,
        ]);

        $response = $this->getJson('/api/quizzes');

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.0.title', 'Test Quiz');
    }

    public function test_quiz_details_include_questions_and_answers(): void
    {
        $quiz = Quiz::create([
            'title' => 'Test Quiz',
            'description' => 'API testing',
            'duration_minutes' => 10,
            'total_marks' => 10,
            'is_published' => true,
        ]);

        $question = Question::create([
            'quiz_id' => $quiz->id,
            'question_text' => 'What does HTML stand for?',
            'marks' => 10,
        ]);

        Answer::create([
            'question_id' => $question->id,
            'answer_text' => 'Hyper Text Markup Language',
            'is_correct' => true,
        ]);

        $response = $this->getJson('/api/quizzes/' . $quiz->id);

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath(
                'data.questions.0.question_text',
                'What does HTML stand for?'
            )
            ->assertJsonPath(
                'data.questions.0.answers.0.answer_text',
                'Hyper Text Markup Language'
            );
    }

    public function test_question_bank_seeder_imports_90_questions_idempotently(): void
    {
        $this->seed(QuestionBankSeeder::class);
        $this->seed(QuestionBankSeeder::class); // Run twice to confirm no duplicates

        $this->assertEquals(9, Quiz::count());
        $this->assertEquals(90, Question::count());
        $this->assertEquals(360, Answer::count());
        $this->assertEquals(90, Answer::where('is_correct', true)->count());
    }

    public function test_full_student_flow_register_login_start_submit_and_result(): void
    {
        $this->seed(QuestionBankSeeder::class);

        // 1. Register
        $reg = $this->postJson('/api/register', [
            'name' => 'Asha Student',
            'email' => 'asha@example.com',
            'college' => 'Test College',
            'place' => 'Bengaluru',
            'password' => 'Password123',
            'password_confirmation' => 'Password123',
        ]);
        $reg->assertCreated()->assertJsonPath('success', true);

        // 2. Login
        $login = $this->postJson('/api/login', [
            'email' => 'asha@example.com',
            'password' => 'Password123',
        ]);
        $login->assertOk()->assertJsonPath('success', true);
        $token = $login->json('data.token');
        $headers = ['Authorization' => 'Bearer ' . $token];

        // 3. Start quiz
        $quiz = Quiz::where('title', 'General Knowledge - Beginner')->firstOrFail();
        $start = $this->withHeaders($headers)->postJson("/api/quizzes/{$quiz->id}/start");
        $start->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonStructure(['data' => ['attempt_id', 'expires_at', 'server_now', 'remaining_seconds']]);
        $attemptId = $start->json('data.attempt_id');

        // 4. Submit 7 correct answers and 3 wrong answers
        $questions = Question::with('answers')->where('quiz_id', $quiz->id)->get();
        $submittedAnswers = [];
        foreach ($questions as $index => $question) {
            $chosen = $index < 7
                ? $question->answers->firstWhere('is_correct', true)
                : $question->answers->firstWhere('is_correct', false);
            $submittedAnswers[] = [
                'question_id' => $question->id,
                'answer_id' => $chosen->id,
            ];
        }

        $submit = $this->withHeaders($headers)->postJson("/api/attempts/{$attemptId}/submit", [
            'answers' => $submittedAnswers,
        ]);
        $submit->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('score', 7)
            ->assertJsonPath('percentage', 70)
            ->assertJsonPath('passed', true)
            ->assertJsonPath('status', 'submitted');

        $this->assertEquals(10, DB::table('user_answers')->where('quiz_attempt_id', $attemptId)->count());

        // 5. Fetch backend result detail
        $result = $this->withHeaders($headers)->getJson("/api/attempts/{$attemptId}");
        $result->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.score', 70)
            ->assertJsonPath('data.correctCount', 7)
            ->assertJsonPath('data.wrongCount', 3)
            ->assertJsonPath('data.unansweredCount', 0)
            ->assertJsonCount(10, 'data.review');

        // 6. Attempt history & leaderboard
        $history = $this->withHeaders($headers)->getJson('/api/attempts');
        $history->assertOk()->assertJsonCount(1, 'data');

        $leaderboard = $this->withHeaders($headers)->getJson('/api/leaderboard');
        $leaderboard->assertOk()->assertJsonPath('data.0.points', 70);
    }

    public function test_server_side_timer_expiry_closes_attempt_even_with_empty_answers(): void
    {
        $this->seed(QuestionBankSeeder::class);
        $user = User::factory()->create(['role' => 'student']);
        $token = $user->createToken('test-token')->plainTextToken;
        $quiz = Quiz::where('title', 'Web Development - Beginner')->firstOrFail();

        $attempt = QuizAttempt::create([
            'quiz_id' => $quiz->id,
            'user_id' => $user->id,
            'started_at' => now()->subMinutes(30),
            'expires_at' => now()->subMinutes(10),
            'score' => 0,
            'status' => 'in_progress',
        ]);

        $response = $this->withHeaders(['Authorization' => 'Bearer ' . $token])
            ->postJson("/api/attempts/{$attempt->id}/submit", [
                'answers' => [],
            ]);

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('status', 'expired')
            ->assertJsonPath('score', 0);

        $this->assertEquals('expired', $attempt->fresh()->status);
    }
}
