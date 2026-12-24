<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ComponentScore extends Model
{
    protected $fillable = ['mark_component_id','user_id','score','entered_by'];
}
