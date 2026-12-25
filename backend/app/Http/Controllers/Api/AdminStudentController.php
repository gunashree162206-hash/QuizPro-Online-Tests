<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AdminStudentController extends Controller
{
    // ADMIN DASHBOARD SUMMARY
    public function dashboard(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'total_students' => DB::table('users')
                    ->where('role', 'student')
                    ->count(),

                'total_logins' => DB::table('login_activities')
                    ->join(
                        'users',
                        'login_activities.user_id',
                        '=',
                        'users.id'
                    )
                    ->where('users.role', 'student')
                    ->count(),

                'total_attempts' => DB::table('quiz_attempts')
                    ->join(
                        'users',
                        'quiz_attempts.user_id',
                        '=',
                        'users.id'
                    )
                    ->where('users.role', 'student')
                    ->count(),

                'active_quizzes' => DB::table('quizzes')
                    ->where('is_published', true)
                    ->count(),

                'total_quizzes' => DB::table('quizzes')->count(),
            ],
        ]);
    }

    // REGISTERED STUDENTS
    public function students(): JsonResponse
    {
        $students = DB::table('users')
            ->leftJoinSub(
                DB::table('login_activities')
                    ->select(
                        'user_id',
                        DB::raw('MAX(login_at) as last_login')
                    )
                    ->groupBy('user_id'),
                'logins',
                'users.id',
                '=',
                'logins.user_id'
            )
            ->leftJoinSub(
                DB::table('quiz_attempts')
                    ->select(
                        'user_id',
                        DB::raw('COUNT(*) as total_attempts')
                    )
                    ->groupBy('user_id'),
                'attempts',
                'users.id',
                '=',
                'attempts.user_id'
            )
            ->where('users.role', 'student')
            ->select(
                'users.id',
                'users.name',
                'users.email',
                'users.college',
                'users.place',
                'users.created_at as registration_date',
                'logins.last_login',
                DB::raw('COALESCE(attempts.total_attempts, 0) as total_attempts')
            )
            ->orderByDesc('users.created_at')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $students,
        ]);
    }

    // STUDENT LOGIN HISTORY
    public function logins(): JsonResponse
    {
        $logins = DB::table('login_activities')
            ->join(
                'users',
                'login_activities.user_id',
                '=',
                'users.id'
            )
            ->where('users.role', 'student')
            ->select(
                'users.name as student_name',
                'users.email as student_email',
                'login_activities.login_at',
                'login_activities.ip_address'
            )
            ->orderByDesc('login_activities.login_at')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $logins,
        ]);
    }

    // STUDENT QUIZ ACTIVITIES
    public function activities(): JsonResponse
    {
        $activities = DB::table('quiz_attempts')
            ->join(
                'users',
                'quiz_attempts.user_id',
                '=',
                'users.id'
            )
            ->leftJoin(
                'quizzes',
                'quiz_attempts.quiz_id',
                '=',
                'quizzes.id'
            )
            ->where('users.role', 'student')
            ->select(
                'users.name as student_name',
                'users.email as student_email',
                'quizzes.title as quiz_name',
                'quizzes.total_marks',
                'quiz_attempts.score',
                'quiz_attempts.status',
                'quiz_attempts.started_at',
                'quiz_attempts.submitted_at as completed_at'
            )
            ->orderByDesc('quiz_attempts.id')
            ->get()
            ->map(function ($row) {
                $totalMarks = (int) ($row->total_marks ?? 0);
                $row->percentage = $totalMarks > 0
                    ? (int) round(($row->score / $totalMarks) * 100)
                    : 0;

                return $row;
            });

        return response()->json([
            'success' => true,
            'data' => $activities,
        ]);
    }
}