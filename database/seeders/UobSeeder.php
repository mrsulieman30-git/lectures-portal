<?php

namespace Database\Seeders;

use App\Models\Semester;
use App\Models\University;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/** First-run data for the University of Bahri edition. Safe to run again. */
class UobSeeder extends Seeder
{
    public function run(): void
    {
        $university = University::firstOrCreate(['slug' => 'university-of-bahri'], ['name' => 'University of Bahri', 'is_active' => true]);
        Semester::firstOrCreate(
            ['university_id' => $university->id, 'name' => 'Bioinformatics Diploma - Batch 7'],
            ['is_active' => true]
        );

        $email = env('UOB_ADMIN_EMAIL');
        $password = env('UOB_ADMIN_PASSWORD');
        if ($email && $password && ! User::where('email', $email)->exists()) {
            User::forceCreate([
                'name' => env('UOB_ADMIN_NAME', 'Mohamad Sulieman'),
                'email' => $email,
                'password' => Hash::make($password),
                'role' => 'admin',
                'status' => 'approved',
                'email_verified_at' => now(),
            ]);
        }
    }
}
