<?php

namespace App\Http\Controllers;

use App\Models\AcademicEvent;
use App\Models\ClassTime;
use App\Models\Semester;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

/** Weekly classes and the academic calendar. Everyone reads them; the admin edits them. */
class TimetableController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $semester = Semester::where('is_active', true)->orderByDesc('id')->first();

        return Inertia::render('Uob/Timetable', [
            'classes' => ClassTime::with(['subject:id,title,code', 'teacher:id,name'])
                ->whereIn('subject_id', ($user->isStudent() ? $user->accessibleSubjects() : Subject::query())->select('subjects.id'))
                ->orderBy('weekday')->orderBy('starts_at')->get(),
            'events' => AcademicEvent::where('semester_id', $semester?->id)->orderBy('starts_on')->get(),
            'term' => [
                'name' => $semester?->name,
                'starts_on' => $semester?->start_date?->format('Y-m-d'),
                'ends_on' => $semester?->end_date?->format('Y-m-d'),
            ],
            'timezone' => config('portal.timezone'),
            'subjects' => $user->isAdmin() ? Subject::active()->orderBy('title')->get(['id', 'title']) : [],
            'teachers' => $user->isAdmin() ? User::where('role', 'teacher')->orderBy('name')->get(['id', 'name']) : [],
        ]);
    }

    public function storeClass(Request $request)
    {
        $this->saveClass($request, new ClassTime);

        return back()->with('message', 'Class saved.');
    }

    public function updateClass(Request $request, ClassTime $classTime)
    {
        $this->saveClass($request, $classTime);

        return back()->with('message', 'Class saved.');
    }

    public function destroyClass(ClassTime $classTime)
    {
        $classTime->delete();

        return back()->with('message', 'Class removed.');
    }

    public function storeEvent(Request $request)
    {
        $semester = Semester::where('is_active', true)->orderByDesc('id')->firstOrFail();
        AcademicEvent::create($this->eventData($request) + ['semester_id' => $semester->id]);

        return back()->with('message', 'Date saved.');
    }

    public function updateEvent(Request $request, AcademicEvent $event)
    {
        $event->update($this->eventData($request));

        return back()->with('message', 'Date saved.');
    }

    public function destroyEvent(AcademicEvent $event)
    {
        $event->delete();

        return back()->with('message', 'Date removed.');
    }

    private function saveClass(Request $request, ClassTime $classTime): void
    {
        $data = $request->validate([
            'subject_id' => ['required', Rule::exists('subjects', 'id')->whereNull('deleted_at')],
            'teacher_id' => ['nullable', Rule::exists('users', 'id')->where('role', 'teacher')],
            'weekday' => ['required', 'integer', 'between:0,6'],
            'starts_at' => ['required', 'date_format:H:i'],
            'ends_at' => ['required', 'date_format:H:i', 'after:starts_at'],
            'kind' => ['required', Rule::in(['theory', 'practical'])],
            'location' => ['nullable', 'string', 'max:255'],
        ]);
        $classTime->fill($data)->save();

        // Whoever teaches a slot also teaches the course.
        if ($classTime->teacher_id) {
            $classTime->subject->teachers()->syncWithoutDetaching([$classTime->teacher_id]);
        }
    }

    private function eventData(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'title_ar' => ['nullable', 'string', 'max:255'],
            'starts_on' => ['required', 'date'],
            'ends_on' => ['nullable', 'date', 'after_or_equal:starts_on'],
        ]);
    }
}
