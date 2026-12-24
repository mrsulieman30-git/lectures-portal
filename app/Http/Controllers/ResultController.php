<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Notification;
use App\Models\ResultRelease;
use App\Models\Subject;
use App\Services\Results;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/**
 * The university representative and the admin set each subject's mark sections.
 * Only the representative releases results to students.
 */
class ResultController extends Controller
{
    private function authorizeOffice(): void
    {
        abort_unless(auth()->user()->isAdmin() || auth()->user()->isUniversity(), 403);
    }

    public function index()
    {
        $this->authorizeOffice();
        $released = ResultRelease::selectRaw('subject_id, count(*) n, max(released_at) at')->groupBy('subject_id')->get()->keyBy('subject_id');

        return Inertia::render('Academics/Results', [
            'subjects' => Subject::with('semester:id,name')->orderBy('title')->get()->map(fn (Subject $s) => [
                'id' => $s->id, 'title' => $s->title, 'code' => $s->code, 'semester' => $s->semester?->name,
                'total_mark' => $s->total_mark,
                'sections' => $s->markComponents()->count(),
                'released' => (int) ($released[$s->id]->n ?? 0),
            ]),
        ]);
    }

    public function show(Subject $subject, Results $results)
    {
        $this->authorizeOffice();

        return Inertia::render('Academics/ResultSubject', [
            'subject' => $subject->only('id', 'title', 'code', 'total_mark'),
            'components' => $subject->markComponents()->get(['id', 'name', 'type', 'marks']),
            'students' => $results->table($subject),
            'releasedAt' => ResultRelease::where('subject_id', $subject->id)->max('released_at'),
            'canRelease' => auth()->user()->isUniversity(),
        ]);
    }

    public function scheme(Request $request, Subject $subject)
    {
        $this->authorizeOffice();
        $data = $request->validate([
            'total_mark' => 'required|integer|min:1|max:1000',
            'components' => 'present|array|max:12',
            'components.*.id' => 'nullable|integer',
            'components.*.name' => 'required|string|max:80',
            'components.*.type' => 'required|in:assignments,exam,practical,attendance,other',
            'components.*.marks' => 'required|numeric|min:0.5|max:1000',
        ]);
        $sum = round(array_sum(array_column($data['components'], 'marks')), 2);
        if ($data['components'] && abs($sum - $data['total_mark']) > 0.001) {
            throw ValidationException::withMessages(['components' => "The sections add up to {$sum}, but the subject total is {$data['total_mark']}."]);
        }

        // A section cannot shrink below a mark already entered in it.
        foreach ($data['components'] as $row) {
            $existing = empty($row['id']) ? null : $subject->markComponents()->find($row['id']);
            if ($existing && $existing->scores()->where('score', '>', $row['marks'])->exists()) {
                throw ValidationException::withMessages(['components' => "Some students already have more than {$row['marks']} in {$row['name']}."]);
            }
        }

        DB::transaction(function () use ($data, $subject) {
            $subject->update(['total_mark' => $data['total_mark']]);
            $keep = [];
            foreach ($data['components'] as $row) {
                $attributes = ['name' => $row['name'], 'type' => $row['type'], 'marks' => $row['marks']];
                $component = empty($row['id']) ? null : $subject->markComponents()->find($row['id']);
                $component ? $component->update($attributes) : $component = $subject->markComponents()->create($attributes);
                $keep[] = $component->id;
            }
            $subject->markComponents()->whereNotIn('id', $keep)->delete();
        });
        ActivityLog::log('mark_scheme_updated', $subject);

        return back()->with('message', 'Mark sections saved.');
    }

    public function release(Subject $subject, Results $results)
    {
        abort_unless(auth()->user()->isUniversity(), 403, 'Only the university representative can release results.');
        $components = $subject->markComponents()->get();
        $students = $results->table($subject);
        if ($components->isEmpty() || ! $students) {
            throw ValidationException::withMessages(['release' => 'Set the mark sections and enrol students first.']);
        }
        $incomplete = count(array_filter($students, fn ($s) => ! $s['complete']));
        if ($incomplete) {
            throw ValidationException::withMessages(['release' => "{$incomplete} student(s) still have missing marks. Complete them before releasing."]);
        }

        DB::transaction(function () use ($subject, $components, $students) {
            ResultRelease::where('subject_id', $subject->id)->delete();
            foreach ($students as $student) {
                ResultRelease::create([
                    'subject_id' => $subject->id,
                    'user_id' => $student['id'],
                    'total' => $student['total'],
                    'total_mark' => $subject->total_mark,
                    'breakdown' => $components->map(fn ($c) => ['name' => $c->name, 'marks' => $c->marks, 'score' => $student['scores'][$c->id]])->all(),
                    'released_by' => auth()->id(),
                    'released_at' => now(),
                ]);
            }
        });
        foreach ($students as $student) {
            Notification::notify($student['id'], 'result_released', "Result released: {$subject->title}", 'Open My Results to see it.', route('results.mine'));
        }
        ActivityLog::log('results_released', $subject);

        return back()->with('message', 'Results released.');
    }

    public function withdraw(Subject $subject)
    {
        abort_unless(auth()->user()->isUniversity(), 403);
        ResultRelease::where('subject_id', $subject->id)->delete();
        ActivityLog::log('results_withdrawn', $subject);

        return back()->with('message', 'Results withdrawn.');
    }

    public function mine()
    {
        return Inertia::render('Academics/MyResults', [
            'results' => ResultRelease::where('user_id', auth()->id())->with('subject:id,title,code')->latest('released_at')->get(),
        ]);
    }
}
