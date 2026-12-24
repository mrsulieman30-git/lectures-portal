<?php

namespace App\Http\Middleware;

use App\Models\Subject;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Admins pass. Teachers pass only when every subject touched by the request
 * (route model or subject_id input) is one they are assigned to.
 */
class ManagesSubjectMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        abort_unless($user && ($user->isAdmin() || $user->isTeacher()), 403);

        if ($user->isAdmin()) {
            return $next($request);
        }

        $ids = [];
        foreach ($request->route()->parameters() as $model) {
            if (! is_object($model)) {
                continue;
            }
            $ids[] = match (true) {
                $model instanceof Subject => $model->id,
                isset($model->assignment_id) => $model->assignment?->subject_id,
                default => $model->subject_id ?? null,
            };
        }
        if ($request->has('subject_id')) {
            $ids[] = (int) $request->input('subject_id');
        }

        // Nothing identifiable means a teacher has no business here.
        abort_if($ids === [], 403);
        foreach ($ids as $id) {
            abort_unless($user->managesSubject($id), 403, 'You do not teach this subject.');
        }

        // Publishing to the whole portal stays with the admin.
        if ($request->has('is_universal')) {
            $document = $request->route('document');
            $request->merge(['is_universal' => is_object($document) && $document->is_universal]);
        }

        return $next($request);
    }
}
