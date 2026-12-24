<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // The weekly timetable: one row per class slot.
        Schema::create('class_times', function (Blueprint $t) {
            $t->id();
            $t->foreignId('subject_id')->constrained()->cascadeOnDelete();
            $t->foreignId('teacher_id')->nullable()->constrained('users')->nullOnDelete();
            $t->unsignedTinyInteger('weekday'); // 0 = Sunday
            $t->string('starts_at', 5);
            $t->string('ends_at', 5);
            $t->string('kind', 20)->default('theory');
            $t->string('location')->nullable();
            $t->timestamps();
        });

        // The academic calendar: term start and end, study week, exams.
        Schema::create('academic_events', function (Blueprint $t) {
            $t->id();
            $t->foreignId('semester_id')->constrained()->cascadeOnDelete();
            $t->string('title');
            $t->string('title_ar')->nullable();
            $t->date('starts_on');
            $t->date('ends_on')->nullable();
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('academic_events');
        Schema::dropIfExists('class_times');
    }
};
