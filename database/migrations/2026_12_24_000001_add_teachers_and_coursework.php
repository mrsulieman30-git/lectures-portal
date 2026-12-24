<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // The old enum could not hold "teacher".
        Schema::table('users', fn (Blueprint $t) => $t->string('role', 20)->default('student')->change());

        Schema::create('subject_teacher', function (Blueprint $t) {
            $t->id();
            $t->foreignId('subject_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->timestamps();
            $t->unique(['subject_id', 'user_id']);
        });

        Schema::table('assignments', function (Blueprint $t) {
            $t->string('type', 20)->default('standard');
            $t->string('code_language', 30)->nullable();
        });
        Schema::table('submissions', fn (Blueprint $t) => $t->string('code_language', 30)->nullable());

        Schema::create('submission_files', function (Blueprint $t) {
            $t->id();
            $t->foreignId('submission_id')->constrained()->cascadeOnDelete();
            $t->string('path');
            $t->string('name');
            $t->string('mime')->nullable();
            $t->unsignedBigInteger('size')->default(0);
            $t->timestamps();
        });

        Schema::create('subject_links', function (Blueprint $t) {
            $t->id();
            $t->foreignId('subject_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('title');
            $t->string('url', 2000);
            $t->text('description')->nullable();
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subject_links');
        Schema::dropIfExists('submission_files');
        Schema::dropIfExists('subject_teacher');
        Schema::table('submissions', fn (Blueprint $t) => $t->dropColumn('code_language'));
        Schema::table('assignments', fn (Blueprint $t) => $t->dropColumn(['type', 'code_language']));
    }
};
