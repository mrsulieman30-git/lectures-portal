<?php

namespace App\Http\Controllers;

use App\Models\Subject;
use Inertia\Inertia;

class TeachingController extends Controller
{
    public function index()
    {
        $user = auth()->user();
        abort_unless($user->isAdmin() || $user->isTeacher(), 403);

        return Inertia::render('Teaching/Index', [
            'subjects' => ($user->isAdmin() ? Subject::query() : $user->accessibleSubjects())
                ->with(['semester:id,name', 'teachers:users.id,name'])
                ->withCount(['documents', 'assignments', 'activeStudents'])
                ->orderBy('title')->get(),
        ]);
    }
}
