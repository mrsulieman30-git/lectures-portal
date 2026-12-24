<?php

namespace App\Http\Controllers;

use App\Models\AttendanceSession;
use App\Models\Subject;
use App\Services\Results;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class AttendanceController extends Controller
{
    private function report(Subject $subject, Results $results): array
    {
        return $results->roster($subject)->map(fn ($s) => [
            'id' => $s->id, 'name' => $s->name, 'student_id_no' => $s->student_id_no,
            ...$results->attendance($subject, $s->id),
        ])->values()->all();
    }

    public function index(Subject $subject, Results $results)
    {
        return Inertia::render('Academics/Attendance', [
            'subject' => $subject->only('id', 'title', 'code'),
            'sessions' => AttendanceSession::where('subject_id', $subject->id)->with('records:id,attendance_session_id,user_id,status')->orderByDesc('held_on')->orderByDesc('id')->get(),
            'report' => $this->report($subject, $results),
        ]);
    }

    public function store(Request $request, Subject $subject, Results $results)
    {
        $data = $request->validate([
            'session_id' => 'nullable|integer',
            'held_on' => 'required|date',
            'topic' => 'nullable|string|max:255',
            'records' => 'required|array',
            'records.*' => 'in:present,late,absent,excused',
        ]);
        $roster = $results->roster($subject)->pluck('id')->flip();

        DB::transaction(function () use ($data, $subject, $request, $roster) {
            $attributes = ['held_on' => $data['held_on'], 'topic' => $data['topic'] ?? null, 'taken_by' => $request->user()->id];
            if (! empty($data['session_id'])) {
                $session = AttendanceSession::where('subject_id', $subject->id)->findOrFail($data['session_id']);
                $session->update($attributes);
            } else {
                $session = AttendanceSession::create([...$attributes, 'subject_id' => $subject->id]);
            }
            foreach ($data['records'] as $userId => $status) {
                if ($roster->has((int) $userId)) {
                    $session->records()->updateOrCreate(['user_id' => $userId], ['status' => $status]);
                }
            }
        });

        return back()->with('message', 'Attendance saved.');
    }

    public function destroy(Subject $subject, int $session)
    {
        AttendanceSession::where('subject_id', $subject->id)->findOrFail($session)->delete();

        return back()->with('message', 'Session deleted.');
    }

    public function export(Subject $subject, Results $results)
    {
        $rows = $this->report($subject, $results);

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['Name', 'Student ID', 'Present', 'Late', 'Absent', 'Excused', 'Attendance %'], escape: '');
            foreach ($rows as $r) {
                // Stop spreadsheet programs treating typed names as formulas.
                $safe = fn ($v) => preg_match('/^[=+\-@]/', (string) $v) ? "'".$v : $v;
                fputcsv($out, [$safe($r['name']), $safe($r['student_id_no']), $r['present'], $r['late'], $r['absent'], $r['excused'], $r['rate']], escape: '');
            }
            fclose($out);
        }, 'attendance-'.($subject->code ?: $subject->id).'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }
}
