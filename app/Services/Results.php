<?php

namespace App\Services;

use App\Models\AttendanceRecord;
use App\Models\ComponentScore;
use App\Models\Subject;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Support\Collection;

class Results
{
    /** Attendance for one student: late counts as present, excused sessions are ignored. */
    public function attendance(Subject $subject, int $userId): array
    {
        $counts = AttendanceRecord::where('user_id', $userId)
            ->whereIn('attendance_session_id', fn ($q) => $q->select('id')->from('attendance_sessions')->where('subject_id', $subject->id))
            ->selectRaw('status, count(*) as n')->groupBy('status')->pluck('n', 'status');

        $present = (int) ($counts['present'] ?? 0) + (int) ($counts['late'] ?? 0);
        $counted = $present + (int) ($counts['absent'] ?? 0);

        return [
            'present' => (int) ($counts['present'] ?? 0),
            'late' => (int) ($counts['late'] ?? 0),
            'absent' => (int) ($counts['absent'] ?? 0),
            'excused' => (int) ($counts['excused'] ?? 0),
            'rate' => $counted ? round($present / $counted * 100, 1) : null,
        ];
    }

    /** Students who belong to the subject. */
    public function roster(Subject $subject): Collection
    {
        return $subject->activeStudents()
            ->where('users.role', 'student')->where('users.status', 'approved')
            ->orderBy('users.name')
            ->get(['users.id', 'users.name', 'users.student_id_no']);
    }

    /**
     * Marks table for a subject. A component score is null while it cannot be
     * computed yet (no marks entered, nothing to average).
     */
    public function table(Subject $subject): array
    {
        $components = $subject->markComponents()->with('scores')->get();
        $assignments = $subject->assignments()->published()->get(['id', 'max_grade', 'deadline']);
        $submissions = Submission::whereIn('assignment_id', $assignments->pluck('id'))
            ->get(['assignment_id', 'user_id', 'grade', 'status'])->groupBy('user_id');

        return $this->roster($subject)->map(function (User $student) use ($subject, $components, $assignments, $submissions) {
            $scores = [];
            foreach ($components as $component) {
                $scores[$component->id] = match ($component->type) {
                    'assignments' => $this->assignmentScore($component->marks, $assignments, $submissions->get($student->id, collect())),
                    'attendance' => ($rate = $this->attendance($subject, $student->id)['rate']) === null ? null : round($component->marks * $rate / 100, 2),
                    default => ($s = $component->scores->firstWhere('user_id', $student->id)) ? (float) $s->score : null,
                };
            }

            return [
                'id' => $student->id,
                'name' => $student->name,
                'student_id_no' => $student->student_id_no,
                'scores' => $scores,
                'total' => round(array_sum(array_map(fn ($v) => $v ?? 0, $scores)), 2),
                'complete' => ! in_array(null, $scores, true),
            ];
        })->values()->all();
    }

    /**
     * Graded work counts for what it earned; a missed assignment counts as zero
     * once its deadline has passed. Work still awaiting a grade keeps the
     * component incomplete.
     */
    private function assignmentScore(float $marks, Collection $assignments, Collection $mine): ?float
    {
        $earned = 0;
        $max = 0;
        foreach ($assignments as $assignment) {
            $submission = $mine->firstWhere('assignment_id', $assignment->id);
            if ($submission && $submission->status !== 'graded') {
                return null;
            }
            if (! $submission && $assignment->deadline->isFuture()) {
                continue;
            }
            $earned += (int) ($submission->grade ?? 0);
            $max += $assignment->max_grade;
        }

        return $max ? round($earned / $max * $marks, 2) : null;
    }
}
