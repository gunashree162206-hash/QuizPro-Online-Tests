<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    /**
     * Temporary one-time production admin bootstrap.
     *
     * Reads ADMIN_EMAIL, ADMIN_PASSWORD, and optional ADMIN_NAME strictly from
     * environment variables. Skips safely when unset so no credentials are ever
     * hardcoded and existing student accounts are never modified.
     *
     * Remove this seeder (and the ADMIN_* env vars on Render) after setup.
     */
    public function run(): void
    {
        $rawEmail = env('ADMIN_EMAIL');
        $rawPassword = env('ADMIN_PASSWORD');

        if ($rawEmail === null || $rawEmail === '') {
            $rawEmail = getenv('ADMIN_EMAIL') ?: '';
        }

        if ($rawPassword === null || $rawPassword === '') {
            $rawPassword = getenv('ADMIN_PASSWORD') ?: '';
        }

        $email = strtolower(trim((string) $rawEmail));
        $password = (string) $rawPassword;
        $name = trim((string) (env('ADMIN_NAME') ?: getenv('ADMIN_NAME') ?: 'Administrator'));

        if ($email === '' || $password === '') {
            $this->command?->info('AdminUserSeeder skipped: ADMIN_EMAIL or ADMIN_PASSWORD not set.');
            return;
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->command?->warn('AdminUserSeeder skipped: ADMIN_EMAIL is not a valid email address.');
            return;
        }

        if (strlen($password) < 8) {
            $this->command?->warn('AdminUserSeeder skipped: ADMIN_PASSWORD must be at least 8 characters.');
            return;
        }

        $existing = User::where('email', $email)->first();

        if ($existing) {
            if ($existing->role === 'admin') {
                $this->command?->info('AdminUserSeeder skipped: admin account already exists.');
                return;
            }

            $this->command?->warn(
                'AdminUserSeeder skipped: email already belongs to a non-admin account.'
            );
            return;
        }

        User::create([
            'name' => $name !== '' ? $name : 'Administrator',
            'email' => $email,
            'password' => Hash::make($password),
            'role' => 'admin',
            'college' => 'QuizPro',
            'place' => null,
        ]);

        $this->command?->info('AdminUserSeeder complete: admin account created successfully.');
    }
}
