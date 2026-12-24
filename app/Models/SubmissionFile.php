<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SubmissionFile extends Model
{
    protected $fillable = ['submission_id','path','name','mime','size'];

    protected $appends = ['url', 'is_image'];
    protected $hidden = ['path'];

    public function submission()
    {
        return $this->belongsTo(Submission::class);
    }

    public function getUrlAttribute(): string
    {
        return route('submission-files.show', $this->id);
    }

    public function getIsImageAttribute(): bool
    {
        return str_starts_with((string) $this->mime, 'image/') && $this->mime !== 'image/svg+xml';
    }
}
