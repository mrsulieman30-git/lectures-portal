<?php

use App\Http\Middleware\AdminMiddleware;
use App\Http\Middleware\ApprovedMiddleware;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\TrackActivity;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            \App\Http\Middleware\SetLocale::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
            TrackActivity::class,
        ]);

        $middleware->redirectGuestsTo(fn () => config('portal.academics') ? '/login' : '/');

        $middleware->validateCsrfTokens(except: [
            'documents/*/stream',
        ]);

        $middleware->alias([
            'admin' => AdminMiddleware::class,
            'agent' => \App\Http\Middleware\AgentMiddleware::class,
            'approved' => ApprovedMiddleware::class,
            'academics' => \App\Http\Middleware\AcademicsMiddleware::class,
            'manages' => \App\Http\Middleware\ManagesSubjectMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Mistyped or stale addresses lead back to the main page.
        $exceptions->render(function (\Symfony\Component\HttpKernel\Exception\NotFoundHttpException $e, Request $request) {
            if ($request->route() === null && $request->isMethod('GET') && ! $request->expectsJson() && ! $request->is('api/*', 'storage/*', 'build/*')
                && pathinfo($request->path(), PATHINFO_EXTENSION) === '') {
                return redirect('/');
            }
        });

        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
