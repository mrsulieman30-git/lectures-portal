<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AcademicsMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        abort_unless(config('portal.academics'), 404);

        return $next($request);
    }
}
