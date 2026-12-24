<?php

namespace App\Http\Controllers;

use App\Models\ComponentScore;
use App\Models\Subject;
use App\Services\Results;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/** Teachers enter exam, practical and other marks for their own subject. */
class MarksController extends Controller
{
    public function edit(Subject $subject, Results $results)
    {
        return Inertia::render('Academics/Marks', [
            'subject' => $subject->only('id', 'title', 'code', 'total_mark'),
            'components' => $subject->markComponents()->get(['id', 'name', 'type', 'marks']),
            'students' => $results->table($subject),
        ]);
    }

    public function update(Request $request, Subject $subject, Results $results)
    {
        $data = $request->validate([
            'scores' => 'required|array',
            'scores.*.component_id' => 'required|integer',
            'scores.*.user_id' => 'required|integer',
            'scores.*.score' => 'nullable|numeric|min:0',
        ]);
        $components = $subject->markComponents()->whereNotIn('type', ['assignments', 'attendance'])->get()->keyBy('id');
        $roster = $results->roster($subject)->pluck('id')->flip();

        foreach ($data['scores'] as $row) {
            $component = $components->get($row['component_id']);
            abort_unless($component && $roster->has($row['user_id']), 422, 'Unknown student or section.');
            if ($row['score'] !== null && $row['score'] > $component->marks) {
                throw ValidationException::withMessages(['scores' => "{$component->name} is out of {$component->marks}."]);
            }
        }

        foreach ($data['scores'] as $row) {
            $key = ['mark_component_id' => $row['component_id'], 'user_id' => $row['user_id']];
            if ($row['score'] === null) {
                ComponentScore::where($key)->delete();
            } else {
                ComponentScore::updateOrCreate($key, ['score' => $row['score'], 'entered_by' => $request->user()->id]);
            }
        }

        return back()->with('message', 'Marks saved.');
    }
}
