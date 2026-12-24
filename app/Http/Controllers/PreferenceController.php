<?php

namespace App\Http\Controllers;

use App\Http\Middleware\SetLocale;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PreferenceController extends Controller
{
    public function locale(Request $request): JsonResponse
    {
        $locale = $request->validate(['locale' => ['required', Rule::in(SetLocale::LOCALES)]])['locale'];
        $request->user()?->forceFill(['locale' => $locale])->save();

        return response()->json(['locale' => $locale])->cookie('ui_locale', $locale, 60 * 24 * 365);
    }

    /** Remembers that namariq has welcomed this person, or that they sent her away. */
    public function assistant(Request $request): JsonResponse
    {
        $data = $request->validate(['welcomed' => 'sometimes|boolean', 'off' => 'sometimes|boolean']);
        $user = $request->user();
        $user->forceFill(['assistant' => array_merge($user->assistant ?? [], $data)])->save();

        return response()->json($user->assistant);
    }
}
