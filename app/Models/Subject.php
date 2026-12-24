<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Subject extends Model
{
    use SoftDeletes;

    /** The Bahri edition swaps the old default colours for its own teal. */
    public function getColorAttribute(?string $value): ?string
    {
        $old = ['#3b82f6', '#ff5e36', '#4f46e5'];

        return config('portal.academics') && in_array(strtolower((string) $value), $old, true) ? '#0F766E' : $value;
    }

    protected $fillable = [
        'title',
        'code',
        'description',
        'guidelines',
        'university_id',
        'semester_id',
        'original_subject_id',
        'color',
        'is_active',
        'total_mark',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    // ─── Relationships ─────────────────────────────────────────

    public function university(): BelongsTo
    {
        return $this->belongsTo(University::class);
    }

    public function semester(): BelongsTo
    {
        return $this->belongsTo(Semester::class);
    }

    public function originalSubject(): BelongsTo
    {
        return $this->belongsTo(Subject::class, 'original_subject_id');
    }

    public function sharedInstances(): HasMany
    {
        return $this->hasMany(Subject::class, 'original_subject_id');
    }

    public function documents(): HasMany
    {
        return $this->hasMany(Document::class)->orderBy('sort_order');
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(Assignment::class)->orderBy('deadline');
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class);
    }

    public function students(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'enrollments')
            ->withPivot('status', 'enrolled_at')
            ->withTimestamps();
    }

    public function activeStudents(): BelongsToMany
    {
        return $this->students()->wherePivot('status', 'active');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class)->orderBy('created_at', 'desc');
    }

    public function updates(): HasMany
    {
        return $this->hasMany(SubjectUpdate::class)->orderBy('created_at', 'desc');
    }

    public function lectureSchedules(): HasMany
    {
        return $this->hasMany(LectureSchedule::class);
    }

    // ─── Scopes ────────────────────────────────────────────────

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeForUniversity($query, $universityId)
    {
        return $query->where('university_id', $universityId);
    }

    // ─── Helpers ───────────────────────────────────────────────

    public function getStudentCountAttribute(): int
    {
        return $this->activeStudents()->count();
    }

    public function getDocumentCountAttribute(): int
    {
        return $this->documents()->count();
    }

    /**
     * Auto-enroll all approved students belonging to this subject's university AND matching semester.
     */
    public function enrollUniversityStudents(): int
    {
        if (! $this->university_id) {
            return 0;
        }

        $students = User::where('role', 'student')
            ->where('status', 'approved')
            ->where('university_id', $this->university_id)
            ->get();

        $count = 0;
        foreach ($students as $student) {
            if ($student->matchesSemesterOfSubject($this)) {
                $enrollment = Enrollment::firstOrCreate([
                    'user_id' => $student->id,
                    'subject_id' => $this->id,
                ], [
                    'status' => 'active',
                    'enrolled_at' => now(),
                ]);

                if ($enrollment->wasRecentlyCreated) {
                    $count++;
                }
            } else {
                // Prune any mismatched enrollment
                Enrollment::where('user_id', $student->id)
                    ->where('subject_id', $this->id)
                    ->delete();
            }
        }

        return $count;
    }

    public function teachers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'subject_teacher')->withTimestamps();
    }

    public function links(): HasMany
    {
        return $this->hasMany(SubjectLink::class)->latest();
    }

    public function markComponents(): HasMany
    {
        return $this->hasMany(MarkComponent::class)->orderBy('id');
    }
}
