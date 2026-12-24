<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    /**
     * Display the student login view.
     */
    public function create(): Response
    {
        return Inertia::render(config('portal.academics') ? 'Uob/Login' : 'Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
            'info' => session('info'),
            'deviceBlocked' => session('device_blocked'),
        ]);
    }

    /**
     * Handle an incoming student authentication request.
     */
    /** One sign-in for everyone; the account's role decides where it lands. */
    public function store(LoginRequest $request): RedirectResponse
    {
        $deviceCheck = $request->authenticateWithDevice();

        if ($deviceCheck['blocked']) {
            return redirect()->route('welcome')->with('device_blocked', $deviceCheck['data']);
        }

        $user = Auth::user();

        if (! $user->isAdmin() && $user->status !== 'approved') {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('welcome')->with('status', 'Your account is waiting for approval from the administrator. You will be able to sign in once it has been approved.');
        }

        $request->session()->regenerate();

        return redirect()->intended(route($user->homeRoute(), absolute: false));
    }

    public function storeAdmin(LoginRequest $request): RedirectResponse
    {
        return $this->store($request);
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return redirect('/');
    }
}
