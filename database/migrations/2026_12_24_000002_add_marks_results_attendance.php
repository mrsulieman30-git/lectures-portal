<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('subjects', fn (Blueprint $t) => $t->unsignedInteger('total_mark')->default(100));

        Schema::create('mark_components', function (Blueprint $t) {
            $t->id();
            $t->foreignId('subject_id')->constrained()->cascadeOnDelete();
            $t->string('name');
            $t->string('type', 20); // assignments, exam, practical, attendance, other
            $t->decimal('marks', 7, 2);
            $t->timestamps();
        });

        Schema::create('component_scores', function (Blueprint $t) {
            $t->id();
            $t->foreignId('mark_component_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->decimal('score', 7, 2);
            $t->foreignId('entered_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamps();
            $t->unique(['mark_component_id', 'user_id']);
        });

        Schema::create('result_releases', function (Blueprint $t) {
            $t->id();
            $t->foreignId('subject_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->decimal('total', 7, 2);
            $t->unsignedInteger('total_mark');
            $t->json('breakdown');
            $t->foreignId('released_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamp('released_at');
            $t->timestamps();
            $t->unique(['subject_id', 'user_id']);
        });

        Schema::create('attendance_sessions', function (Blueprint $t) {
            $t->id();
            $t->foreignId('subject_id')->constrained()->cascadeOnDelete();
            $t->date('held_on');
            $t->string('topic')->nullable();
            $t->foreignId('taken_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamps();
        });

        Schema::create('attendance_records', function (Blueprint $t) {
            $t->id();
            $t->foreignId('attendance_session_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('status', 10); // present, late, absent, excused
            $t->timestamps();
            $t->unique(['attendance_session_id', 'user_id']);
        });
    }

    public function down(): void
    {
        foreach (['attendance_records', 'attendance_sessions', 'result_releases', 'component_scores', 'mark_components'] as $table) {
            Schema::dropIfExists($table);
        }
        Schema::table('subjects', fn (Blueprint $t) => $t->dropColumn('total_mark'));
    }
};
