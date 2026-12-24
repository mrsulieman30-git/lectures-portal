<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Arabic or English for the Bahri edition: this device's choice first, then the
 * account's saved choice, then the language of the browser.
 */
class SetLocale
{
    public const LOCALES = ['en', 'ar'];

    public function handle(Request $request, Closure $next): Response
    {
        if (config('portal.academics')) {
            $choice = $request->cookie('ui_locale') ?? $request->user()?->locale ?? $request->getPreferredLanguage(self::LOCALES);
            app()->setLocale(in_array($choice, self::LOCALES, true) ? $choice : 'en');
        }

        return $next($request);
    }
}
