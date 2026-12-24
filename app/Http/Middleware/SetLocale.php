<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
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
            // A shared link such as /features?lang=ar picks the language and is remembered.
            $linked = $request->query('lang');
            if (in_array($linked, self::LOCALES, true)) {
                Cookie::queue('ui_locale', $linked, 60 * 24 * 365);
            } else {
                $linked = null;
            }

            $choice = $linked ?? $request->cookie('ui_locale') ?? $request->user()?->locale ?? $request->getPreferredLanguage(self::LOCALES);
            app()->setLocale(in_array($choice, self::LOCALES, true) ? $choice : 'en');
        }

        return $next($request);
    }
}
