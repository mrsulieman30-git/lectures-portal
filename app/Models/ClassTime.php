<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClassTime extends Model
{
    protected $fillable = ['subject_id', 'teacher_id', 'weekday', 'starts_at', 'ends_at', 'kind', 'location'];

    protected $casts = ['weekday' => 'integer'];

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }
}
