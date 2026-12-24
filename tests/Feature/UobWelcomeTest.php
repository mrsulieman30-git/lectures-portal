<?php

namespace Tests\Feature;

use App\Models\Semester;
use App\Models\University;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class UobWelcomeTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['portal.edition' => 'uob', 'portal.academics' => true]);
    }

    public function test_main_address_is_the_welcome_page_and_login_has_its_own(): void
    {
        $this->get('/')->assertInertia(fn (AssertableInertia $page) => $page->component('Uob/Landing'));
        $this->get('/login')->assertInertia(fn (AssertableInertia $page) => $page->component('Uob/Login'));
        $this->withSession(['status' => 'Waiting for approval'])->get('/')->assertRedirect('/login');
    }

    public function test_registration_fills_the_university_and_batch_itself(): void
    {
        $university = University::create(['name' => 'University of Bahri', 'slug' => 'university-of-bahri', 'is_active' => true]);
        $semester = Semester::create(['university_id' => $university->id, 'name' => 'Batch 7', 'is_active' => true]);

        $this->post('/register', [
            'role' => 'student', 'name' => 'New Student', 'email' => 'new@example.test',
            'password' => 'Passw0rd-demo', 'password_confirmation' => 'Passw0rd-demo',
        ])->assertRedirect('/');

        $user = User::where('email', 'new@example.test')->firstOrFail();
        $this->assertSame([$university->id, $semester->id, 'pending', null], [$user->university_id, $user->semester_id, $user->status, $user->year]);
    }
}
