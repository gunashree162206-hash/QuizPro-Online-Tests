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
            ->assertJsonPath('data.0.title', 'Test Quiz')
            ->assertJsonPath('data.0.is_published', true)
            ->assertJsonPath('data.0.questions_count', 0)
            ->assertJsonPath('data.0.attempts_count', 0);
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
            )
            ->assertJsonMissingPath('data.questions.0.answers.0.is_correct');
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

        // 6. Attempt history & leaderboard (no email leak)
        $history = $this->withHeaders($headers)->getJson('/api/attempts');
        $history->assertOk()->assertJsonCount(1, 'data');

        $leaderboard = $this->withHeaders($headers)->getJson('/api/leaderboard');
        $leaderboard->assertOk()
            ->assertJsonPath('data.0.points', 70)
            ->assertJsonPath('data.0.rank', 1)
            ->assertJsonMissingPath('data.0.studentEmail');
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

    public function test_refresh_resumes_active_attempt_without_resetting_timer_and_preserves_saved_answers(): void
    {
        $this->seed(QuestionBankSeeder::class);
        $user = User::factory()->create(['role' => 'student']);
        $headers = ['Authorization' => 'Bearer ' . $user->createToken('student')->plainTextToken];
        $quiz = Quiz::where('title', 'Computer Fundamentals - Beginner')->firstOrFail();
        $firstQuestion = Question::with('answers')->where('quiz_id', $quiz->id)->orderBy('id')->firstOrFail();
        $correctAnswer = $firstQuestion->answers->firstWhere('is_correct', true);

        $start1 = $this->withHeaders($headers)->postJson("/api/quizzes/{$quiz->id}/start");
        $start1->assertCreated()->assertJsonPath('data.resumed', false);
        $attemptId = $start1->json('data.attempt_id');
        $expiresAt = $start1->json('data.expires_at');

        // Auto-save an answer before refresh
        $this->withHeaders($headers)->postJson("/api/attempts/{$attemptId}/answers", [
            'question_id' => $firstQuestion->id,
            'answer_id' => $correctAnswer->id,
        ])->assertOk()->assertJsonPath('success', true);

        // Simulate page refresh calling /start again
        $start2 = $this->withHeaders($headers)->postJson("/api/quizzes/{$quiz->id}/start");
        $start2->assertOk()
            ->assertJsonPath('data.resumed', true)
            ->assertJsonPath('data.attempt_id', $attemptId)
            ->assertJsonPath('data.expires_at', $expiresAt)
            ->assertJsonPath("data.saved_answers.{$firstQuestion->id}", $correctAnswer->id);

        $this->assertEquals(1, QuizAttempt::where('user_id', $user->id)->count());
    }

    public function test_post_expiry_answers_are_rejected_and_only_pre_expiry_saved_answers_are_scored(): void
    {
        $this->seed(QuestionBankSeeder::class);
        $user = User::factory()->create(['role' => 'student']);
        $headers = ['Authorization' => 'Bearer ' . $user->createToken('student')->plainTextToken];
        $quiz = Quiz::where('title', 'Web Development - Beginner')->firstOrFail();
        $questions = Question::with('answers')->where('quiz_id', $quiz->id)->orderBy('id')->get();

        $attempt = QuizAttempt::create([
            'quiz_id' => $quiz->id,
            'user_id' => $user->id,
            'started_at' => now()->subMinutes(15),
            'expires_at' => now()->addMinutes(5),
            'score' => 0,
            'status' => 'in_progress',
        ]);

        // Save 1 correct answer BEFORE expiry
        $q0 = $questions[0];
        $a0 = $q0->answers->firstWhere('is_correct', true);
        $this->withHeaders($headers)->postJson("/api/attempts/{$attempt->id}/answers", [
            'question_id' => $q0->id,
            'answer_id' => $a0->id,
        ])->assertOk();

        // Force expiry on the server
        $attempt->update(['expires_at' => now()->subMinute()]);

        // Attempt to save another answer after expiry -> rejected with 409 and attempt closed
        $q1 = $questions[1];
        $a1 = $q1->answers->firstWhere('is_correct', true);
        $lateSave = $this->withHeaders($headers)->postJson("/api/attempts/{$attempt->id}/answers", [
            'question_id' => $q1->id,
            'answer_id' => $a1->id,
        ]);
        $lateSave->assertStatus(409)->assertJsonPath('status', 'expired');

        // Only the 1 pre-expiry answer should be scored
        $this->assertEquals('expired', $attempt->fresh()->status);
        $this->assertEquals(1, $attempt->fresh()->score);
        $this->assertEquals(1, DB::table('user_answers')->where('quiz_attempt_id', $attempt->id)->count());
    }

    public function test_duplicate_submission_and_cross_student_access_are_blocked(): void
    {
        $this->seed(QuestionBankSeeder::class);
        $studentA = User::factory()->create(['role' => 'student']);
        $studentB = User::factory()->create(['role' => 'student']);
        $headersA = ['Authorization' => 'Bearer ' . $studentA->createToken('a')->plainTextToken];
        $headersB = ['Authorization' => 'Bearer ' . $studentB->createToken('b')->plainTextToken];

        $quiz = Quiz::where('title', 'General Knowledge - Beginner')->firstOrFail();
        $attemptId = $this->withHeaders($headersA)->postJson("/api/quizzes/{$quiz->id}/start")->json('data.attempt_id');

        // First submit succeeds
        $this->withHeaders($headersA)->postJson("/api/attempts/{$attemptId}/submit", [
            'answers' => [],
        ])->assertOk()->assertJsonPath('status', 'submitted');

        // Duplicate submit returns 409
        $this->withHeaders($headersA)->postJson("/api/attempts/{$attemptId}/submit", [
            'answers' => [],
        ])->assertStatus(409);

        // Student B cannot view Student A's attempt or submit to it
        $this->app['auth']->forgetGuards();
        $this->withHeaders($headersB)->getJson("/api/attempts/{$attemptId}")->assertNotFound();
        $this->app['auth']->forgetGuards();
        $this->withHeaders($headersB)->postJson("/api/attempts/{$attemptId}/submit", ['answers' => []])->assertNotFound();
    }

    public function test_weighted_marks_and_leaderboard_filters_ties_and_privacy(): void
    {
        $quizGk = Quiz::create([
            'title' => 'General Knowledge - Beginner',
            'description' => 'Weighted GK',
            'duration_minutes' => 10,
            'total_marks' => 6,
            'is_published' => true,
        ]);
        $q1 = Question::create(['quiz_id' => $quizGk->id, 'question_text' => 'Q1', 'marks' => 4]);
        $q1Right = Answer::create(['question_id' => $q1->id, 'answer_text' => 'R1', 'is_correct' => true]);
        Answer::create(['question_id' => $q1->id, 'answer_text' => 'W1', 'is_correct' => false]);

        $q2 = Question::create(['quiz_id' => $quizGk->id, 'question_text' => 'Q2', 'marks' => 2]);
        $q2Right = Answer::create(['question_id' => $q2->id, 'answer_text' => 'R2', 'is_correct' => true]);
        $q2Wrong = Answer::create(['question_id' => $q2->id, 'answer_text' => 'W2', 'is_correct' => false]);

        $quizWeb = Quiz::create([
            'title' => 'Web Development - Advanced',
            'description' => 'Web Adv',
            'duration_minutes' => 20,
            'total_marks' => 2,
            'is_published' => true,
        ]);
        $wq1 = Question::create(['quiz_id' => $quizWeb->id, 'question_text' => 'WQ1', 'marks' => 2]);
        $wq1Right = Answer::create(['question_id' => $wq1->id, 'answer_text' => 'WR1', 'is_correct' => true]);
        Answer::create(['question_id' => $wq1->id, 'answer_text' => 'WW1', 'is_correct' => false]);

        $alice = User::factory()->create(['name' => 'Alice', 'role' => 'student']);
        $bob = User::factory()->create(['name' => 'Bob', 'role' => 'student']);
        $carol = User::factory()->create(['name' => 'Carol', 'role' => 'student']);

        $hAlice = ['Authorization' => 'Bearer ' . $alice->createToken('a')->plainTextToken];
        $hBob = ['Authorization' => 'Bearer ' . $bob->createToken('b')->plainTextToken];
        $hCarol = ['Authorization' => 'Bearer ' . $carol->createToken('c')->plainTextToken];

        // Alice: GK 1 correct (4/6 marks = 67%, 10 pts) + Web 1 correct (2/2 = 100%, 10 pts) => 20 pts total
        $a1 = $this->withHeaders($hAlice)->postJson("/api/quizzes/{$quizGk->id}/start")->json('data.attempt_id');
        $this->withHeaders($hAlice)->postJson("/api/attempts/{$a1}/submit", [
            'answers' => [
                ['question_id' => $q1->id, 'answer_id' => $q1Right->id],
                ['question_id' => $q2->id, 'answer_id' => $q2Wrong->id],
            ],
        ])->assertOk()->assertJsonPath('score', 4)->assertJsonPath('total_marks', 6)->assertJsonPath('percentage', 67)->assertJsonPath('passed', true);

        $a2 = $this->withHeaders($hAlice)->postJson("/api/quizzes/{$quizWeb->id}/start")->json('data.attempt_id');
        $this->withHeaders($hAlice)->postJson("/api/attempts/{$a2}/submit", [
            'answers' => [['question_id' => $wq1->id, 'answer_id' => $wq1Right->id]],
        ])->assertOk()->assertJsonPath('score', 2)->assertJsonPath('percentage', 100);

        // Bob: GK 2 correct (6/6 marks, 20 pts) => tied with Alice overall at rank 1
        $this->app['auth']->forgetGuards();
        $b1 = $this->withHeaders($hBob)->postJson("/api/quizzes/{$quizGk->id}/start")->json('data.attempt_id');
        $this->app['auth']->forgetGuards();
        $this->withHeaders($hBob)->postJson("/api/attempts/{$b1}/submit", [
            'answers' => [
                ['question_id' => $q1->id, 'answer_id' => $q1Right->id],
                ['question_id' => $q2->id, 'answer_id' => $q2Right->id],
            ],
        ])->assertOk();

        // Carol: Web 1 correct (10 pts) => overall rank 3 (competition ranking: 1, 1, 3)
        $this->app['auth']->forgetGuards();
        $c1 = $this->withHeaders($hCarol)->postJson("/api/quizzes/{$quizWeb->id}/start")->json('data.attempt_id');
        $this->app['auth']->forgetGuards();
        $this->withHeaders($hCarol)->postJson("/api/attempts/{$c1}/submit", [
            'answers' => [['question_id' => $wq1->id, 'answer_id' => $wq1Right->id]],
        ])->assertOk();

        // Overall leaderboard: Alice & Bob tied #1 (20 pts), Carol #3 (10 pts), no email leaked
        $overall = $this->getJson('/api/leaderboard');
        $overall->assertOk()
            ->assertJsonPath('data.0.rank', 1)
            ->assertJsonPath('data.0.studentName', 'Alice')
            ->assertJsonPath('data.0.points', 20)
            ->assertJsonPath('data.0.attempts', 2)
            ->assertJsonPath('data.1.rank', 1)
            ->assertJsonPath('data.1.studentName', 'Bob')
            ->assertJsonPath('data.1.points', 20)
            ->assertJsonPath('data.2.rank', 3)
            ->assertJsonPath('data.2.studentName', 'Carol')
            ->assertJsonPath('data.2.points', 10)
            ->assertJsonMissingPath('data.0.studentEmail');

        // Filtered by subject: General Knowledge => Bob #1 (20 pts), Alice #2 (10 pts), Carol excluded
        $gkBoard = $this->getJson('/api/leaderboard?subject=General+Knowledge');
        $gkBoard->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.studentName', 'Bob')
            ->assertJsonPath('data.0.points', 20)
            ->assertJsonPath('data.1.studentName', 'Alice')
            ->assertJsonPath('data.1.points', 10);

        // Filtered by level: Advanced => Alice & Carol tied #1 (10 pts)
        $this->app['auth']->forgetGuards();
        $advBoard = $this->withHeaders($hCarol)->getJson('/api/leaderboard?level=advanced');
        $advBoard->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.rank', 1)
            ->assertJsonPath('data.1.rank', 1)
            ->assertJsonPath('meta.my_rank', 1)
            ->assertJsonPath('meta.my_points', 10);
    }

    public function test_admin_authorization_and_crud_endpoints(): void
    {
        $student = User::factory()->create(['role' => 'student']);
        $admin = User::factory()->create(['role' => 'admin']);
        $studentHeaders = ['Authorization' => 'Bearer ' . $student->createToken('s')->plainTextToken];
        $adminHeaders = ['Authorization' => 'Bearer ' . $admin->createToken('a')->plainTextToken];

        // Unauthenticated gets 401
        $this->getJson('/api/admin/dashboard')->assertUnauthorized();
        $this->getJson('/api/admin/students')->assertUnauthorized();
        $this->postJson('/api/admin/quizzes', [])->assertUnauthorized();

        // Student gets 403 on all admin routes
        $this->withHeaders($studentHeaders)->getJson('/api/admin/dashboard')->assertForbidden();
        $this->withHeaders($studentHeaders)->getJson('/api/admin/students')->assertForbidden();
        $this->withHeaders($studentHeaders)->getJson('/api/admin/logins')->assertForbidden();
        $this->withHeaders($studentHeaders)->getJson('/api/admin/activities')->assertForbidden();
        $this->withHeaders($studentHeaders)->postJson('/api/admin/quizzes', [])->assertForbidden();

        // Admin creates quiz (total_marks authoritatively computed from question marks)
        $this->app['auth']->forgetGuards();
        $createRes = $this->withHeaders($adminHeaders)->postJson('/api/admin/quizzes', [
            'title' => 'Admin Sample Quiz',
            'description' => 'Testing creation',
            'duration_minutes' => 12,
            'total_marks' => 999,
            'questions' => [
                [
                    'question_text' => '2 + 2 = ?',
                    'marks' => 5,
                    'answers' => [
                        ['answer_text' => '3', 'is_correct' => false],
                        ['answer_text' => '4', 'is_correct' => true],
                        ['answer_text' => '5', 'is_correct' => false],
                        ['answer_text' => '6', 'is_correct' => false],
                    ],
                ],
            ],
        ]);
        $createRes->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.total_marks', 5);

        $quizId = $createRes->json('data.id');

        // Admin views summary, students, logins, activities
        $this->withHeaders($adminHeaders)->getJson('/api/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('data.total_students', 1)
            ->assertJsonPath('data.active_quizzes', 1)
            ->assertJsonPath('data.total_quizzes', 1);

        $this->withHeaders($adminHeaders)->getJson('/api/admin/students')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->withHeaders($adminHeaders)->getJson('/api/admin/logins')->assertOk();
        $this->withHeaders($adminHeaders)->getJson('/api/admin/activities')->assertOk();

        // Admin deletes quiz
        $this->withHeaders($adminHeaders)->deleteJson("/api/admin/quizzes/{$quizId}")
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertDatabaseMissing('quizzes', ['id' => $quizId]);
    }

    public function test_invalid_login_and_validation_return_proper_error_codes(): void
    {
        $this->postJson('/api/register', [
            'name' => '',
            'email' => 'not-an-email',
            'password' => 'short',
        ])->assertStatus(422);

        $this->postJson('/api/login', [
            'email' => 'nobody@example.com',
            'password' => 'wrongpass',
        ])->assertUnauthorized();
    }

    public function test_logout_without_accept_header_returns_401_and_valid_logout_revokes_token(): void
    {
        // Regression test for live 500: POST /api/logout without Accept: application/json
        $unauth = $this->post('/api/logout');
        $unauth->assertStatus(401)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Unauthenticated.');

        // Valid login -> logout revokes Sanctum token
        $user = User::factory()->create([
            'email' => 'logouttest@example.com',
            'password' => 'Password123',
            'role' => 'student',
        ]);

        $token = $this->postJson('/api/login', [
            'email' => 'logouttest@example.com',
            'password' => 'Password123',
        ])->assertOk()->json('data.token');

        $this->assertEquals(1, $user->tokens()->count());

        $this->app['auth']->forgetGuards();
        $this->withHeaders(['Authorization' => 'Bearer ' . $token])
            ->postJson('/api/logout')
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertEquals(0, $user->tokens()->count());

        // Reusing revoked token must fail with 401
        $this->app['auth']->forgetGuards();
        $this->withHeaders(['Authorization' => 'Bearer ' . $token])
            ->getJson('/api/student/profile')
            ->assertStatus(401);
    }

    public function test_public_registration_cannot_create_admin_account(): void
    {
        $res = $this->postJson('/api/register', [
            'name' => 'Sneaky Student',
            'email' => 'sneaky@example.com',
            'college' => 'Test College',
            'place' => 'Mysuru',
            'password' => 'Password123',
            'password_confirmation' => 'Password123',
            'role' => 'admin',
        ]);

        $res->assertCreated()
            ->assertJsonPath('data.user.role', 'student');

        $this->assertDatabaseHas('users', [
            'email' => 'sneaky@example.com',
            'role' => 'student',
        ]);
    }

    public function test_admin_can_list_edit_unpublish_and_republish_quizzes(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $student = User::factory()->create(['role' => 'student']);
        $adminHeaders = ['Authorization' => 'Bearer ' . $admin->createToken('admin')->plainTextToken];
        $studentHeaders = ['Authorization' => 'Bearer ' . $student->createToken('student')->plainTextToken];

        // Student cannot access admin quiz listing / update / publish
        $this->withHeaders($studentHeaders)->getJson('/api/admin/quizzes')->assertForbidden();

        $this->app['auth']->forgetGuards();
        $quizId = $this->withHeaders($adminHeaders)->postJson('/api/admin/quizzes', [
            'title' => 'Original Title',
            'description' => 'Initial desc',
            'duration_minutes' => 10,
            'total_marks' => 1,
            'questions' => [
                [
                    'question_text' => 'Sample Q?',
                    'marks' => 1,
                    'answers' => [
                        ['answer_text' => 'A', 'is_correct' => true],
                        ['answer_text' => 'B', 'is_correct' => false],
                        ['answer_text' => 'C', 'is_correct' => false],
                        ['answer_text' => 'D', 'is_correct' => false],
                    ],
                ],
            ],
        ])->assertCreated()->json('data.id');

        // Edit quiz
        $this->withHeaders($adminHeaders)->putJson("/api/admin/quizzes/{$quizId}", [
            'title' => 'Updated Title',
            'duration_minutes' => 15,
        ])->assertOk()
            ->assertJsonPath('data.title', 'Updated Title')
            ->assertJsonPath('data.duration_minutes', 15);

        // Unpublish hides from public quiz endpoints, still visible in /api/admin/quizzes
        $this->withHeaders($adminHeaders)->patchJson("/api/admin/quizzes/{$quizId}/publish", [
            'is_published' => false,
        ])->assertOk()->assertJsonPath('data.is_published', false);

        $this->getJson("/api/quizzes/{$quizId}")->assertNotFound();
        $this->getJson('/api/quizzes')->assertOk()->assertJsonCount(0, 'data');
        $this->withHeaders($adminHeaders)->getJson('/api/admin/quizzes')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.is_published', false);

        // Republish restores visibility
        $this->withHeaders($adminHeaders)->patchJson("/api/admin/quizzes/{$quizId}/publish", [
            'is_published' => true,
        ])->assertOk()->assertJsonPath('data.is_published', true);

        $this->getJson("/api/quizzes/{$quizId}")->assertOk();
    }

    public function test_in_progress_attempt_hides_answers_and_invalid_submission_returns_422(): void
    {
        $this->seed(QuestionBankSeeder::class);
        $student = User::factory()->create(['role' => 'student']);
        $headers = ['Authorization' => 'Bearer ' . $student->createToken('s')->plainTextToken];
        $quiz = Quiz::where('title', 'General Knowledge - Beginner')->firstOrFail();

        $attemptId = $this->withHeaders($headers)
            ->postJson("/api/quizzes/{$quiz->id}/start")
            ->assertCreated()
            ->json('data.attempt_id');

        // Cannot inspect result/correct answers while still in_progress and not expired
        $this->withHeaders($headers)->getJson("/api/attempts/{$attemptId}")->assertStatus(409);

        // Invalid question/answer returns 422
        $this->withHeaders($headers)->postJson("/api/attempts/{$attemptId}/submit", [
            'answers' => [
                ['question_id' => 999999, 'answer_id' => 999999],
            ],
        ])->assertStatus(422);
    }
}
