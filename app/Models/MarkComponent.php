<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MarkComponent extends Model
{
    protected $fillable = ['subject_id','name','type','marks'];

    protected $casts = ['marks' => 'float'];

    public function scores()
    {
        return $this->hasMany(ComponentScore::class);
    }
}
