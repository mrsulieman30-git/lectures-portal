<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_main_page_is_the_only_login_screen(): void
    {
        $this->get('/')->assertOk();
        $this->get('/login')->assertRedirect('/');
        $this->get('/admin/login')->assertRedirect('/');
        $this->get('/dashboard')->assertRedirect('/');
        $this->get('/some/mistyped/address')->assertRedirect('/');
    }

    public function test_users_can_authenticate_using_the_login_screen(): void
    {
        $user = User::factory()->create();

        $response = $this->post('/login', [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_users_can_not_authenticate_with_invalid_password(): void
    {
        $user = User::factory()->create();

        $this->post('/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);

        $this->assertGuest();
    }

    public function test_users_can_logout(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post('/logout');

        $this->assertGuest();
        $response->assertRedirect('/');
    }

    public function test_admin_can_authenticate_using_admin_login_screen(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->post('/admin/login', [
            'email' => $admin->email,
            'password' => 'password',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('admin.dashboard', absolute: false));
    }

    public function test_every_role_signs_in_from_the_main_page(): void
    {
        foreach (['admin' => 'admin.dashboard', 'teacher' => 'teaching.index', 'student' => 'dashboard'] as $role => $home) {
            $user = User::factory()->create(['role' => $role]);

            $this->post('/login', ['email' => $user->email, 'password' => 'password'])
                ->assertRedirect(route($home, absolute: false));
            $this->post('/logout');
        }
    }

    public function test_unapproved_accounts_cannot_sign_in(): void
    {
        $user = User::factory()->create(['role' => 'teacher', 'status' => 'pending']);

        $this->post('/login', ['email' => $user->email, 'password' => 'password'])->assertRedirect(route('welcome'));
        $this->assertGuest();
    }
}
