<?php

namespace Tests\Feature;

use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;
use App\Models\Quiz;
use App\Models\Question;
use App\Models\Answer;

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
}
