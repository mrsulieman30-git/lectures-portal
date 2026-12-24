<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ResultRelease extends Model
{
    protected $fillable = ['subject_id','user_id','total','total_mark','breakdown','released_by','released_at'];

    protected $casts = ['breakdown' => 'array', 'released_at' => 'datetime', 'total' => 'float'];

    public function subject()
    {
        return $this->belongsTo(Subject::class);
    }
}
