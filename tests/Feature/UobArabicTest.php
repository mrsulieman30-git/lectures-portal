<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UobArabicTest extends TestCase
{
    use RefreshDatabase;

    public function test_arabic_browser_gets_a_right_to_left_page(): void
    {
        config(['portal.academics' => true]);

        $this->withHeader('Accept-Language', 'ar-SD,ar;q=0.9')->get('/login')->assertOk()->assertSee('lang="ar" dir="rtl"', false);
        $this->withHeader('Accept-Language', 'en-US')->get('/login')->assertSee('dir="ltr"', false);
    }

    public function test_choice_is_remembered_for_the_device_and_the_account(): void
    {
        config(['portal.academics' => true]);
        $user = User::factory()->create();

        $this->actingAs($user)->postJson('/locale', ['locale' => 'ar'])->assertOk()->assertCookie('ui_locale', 'ar');
        $this->assertSame('ar', $user->fresh()->locale);

        // a new device without the cookie still opens in Arabic
        $this->withHeader('Accept-Language', 'en-US')->get('/profile')->assertSee('dir="rtl"', false);
        $this->postJson('/locale', ['locale' => 'fr'])->assertStatus(422);
    }

    public function test_validation_messages_are_arabic(): void
    {
        config(['portal.academics' => true]);

        $this->withHeader('Accept-Language', 'ar')->postJson('/login', [])->assertStatus(422)
            ->assertJsonPath('errors.email.0', 'حقل البريد الإلكتروني مطلوب.');
    }

    public function test_the_portal_edition_stays_in_english(): void
    {
        config(['portal.academics' => false]);

        $this->withHeader('Accept-Language', 'ar')->get('/')->assertSee('dir="ltr"', false);
    }

    public function test_namariq_remembers_being_sent_away(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->postJson('/assistant', ['welcomed' => true])->assertOk();
        $this->actingAs($user)->postJson('/assistant', ['off' => true])->assertOk();

        $this->assertEquals(['welcomed' => true, 'off' => true], $user->fresh()->assistant);
    }
}
