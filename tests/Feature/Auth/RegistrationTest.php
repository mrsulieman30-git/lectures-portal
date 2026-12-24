<?php

namespace Tests\Feature\Auth;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_screen_can_be_rendered(): void
    {
        // Typed or shared address: back to sign-in.
        $this->get('/register')->assertRedirect('/');

        // Clicking "Register" on the main page.
        $version = (string) app(\App\Http\Middleware\HandleInertiaRequests::class)->version(request());
        $this->get('/register', ['X-Inertia' => 'true', 'X-Inertia-Version' => $version])
            ->assertOk()->assertJsonPath('component', 'Auth/Register');
    }

    public function test_new_users_can_register(): void
    {
        $response = $this->post('/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role' => 'student',
        ]);

        $this->assertGuest();
        $response->assertRedirect(route('welcome', absolute: false));
        $response->assertSessionHas('status');
    }

    public function test_nobody_can_register_as_the_university_representative(): void
    {
        foreach (['university', 'admin'] as $role) {
            $this->post('/register', [
                'name' => 'X', 'email' => "$role@example.com", 'password' => 'password',
                'password_confirmation' => 'password', 'role' => $role,
            ])->assertSessionHasErrors('role');
        }
    }
}
