<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AttendanceSession extends Model
{
    protected $fillable = ['subject_id','held_on','topic','taken_by'];

    protected $casts = ['held_on' => 'date:Y-m-d'];

    public function records()
    {
        return $this->hasMany(AttendanceRecord::class);
    }
}
