<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AgentApiAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_students_and_teachers_cannot_use_the_agent_api(): void
    {
        foreach (['student', 'teacher'] as $role) {
            $user = User::factory()->create(['role' => $role, 'status' => 'approved']);

            $this->postJson('/api/agent/login', ['email' => $user->email, 'password' => 'password'])->assertForbidden();

            Sanctum::actingAs($user);
            $this->getJson('/api/agent/submissions/pending')->assertForbidden();
        }
    }
}
