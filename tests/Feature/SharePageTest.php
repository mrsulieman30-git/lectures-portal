<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SharePageTest extends TestCase
{
    use RefreshDatabase;

    public function test_features_page_is_public_with_a_link_preview_in_both_languages(): void
    {
        config(['portal.edition' => 'uob', 'portal.academics' => true]);

        $this->get('/features')->assertOk()->assertSee('brand/og-features.jpg')->assertSee('lang="en"', false);
        $this->get('/features?lang=ar')->assertOk()->assertSee('lang="ar"', false)->assertCookie('ui_locale', 'ar');
        $this->get('/')->assertSee('brand/og-home.jpg');

        foreach (['og-home.jpg', 'og-features.jpg', 'uob-mark.svg', 'uob-192.png', 'uob-512.png', 'uob-180.png', 'uob-favicon.png'] as $file) {
            $this->assertFileExists(public_path("brand/{$file}"));
        }
    }

    public function test_other_edition_has_no_features_page(): void
    {
        config(['portal.academics' => false]);

        $this->get('/features')->assertNotFound();
    }
}
