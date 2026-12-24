<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AgentMiddleware
{
    /** The agent API can read and grade every submission: administrators and assistants only. */
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()?->isAdminOrAssistant()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        return $next($request);
    }
}
