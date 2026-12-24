<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Assignment;
use App\Models\Notification;
use App\Models\Subject;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class AssignmentController extends Controller
{
    /**
     * Create a new assignment.
     */
    public function store(Request $request, Subject $subject)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'deadline' => 'required|date',
            'max_grade' => 'required|integer|min:1|max:1000',
            'allow_late' => 'boolean',
            'late_penalty_percent' => 'integer|min:0|max:100',
            'allow_resubmit' => 'boolean',
            'rubric' => 'nullable|string',
            'attachment' => 'nullable|file|max:10240',
            'type' => 'sometimes|in:standard,code',
            'code_language' => 'nullable|string|max:30',
        ]);

        if ($request->hasFile('attachment')) {
            $validated['attachment_path'] = $request->file('attachment')
                ->store("assignments/{$subject->id}", 'public');
        }
        unset($validated['attachment']);

        $assignment = $subject->assignments()->create($validated);

        // Notify enrolled students
        $enrolledUserIds = $subject->activeStudents()->pluck('users.id');
        foreach ($enrolledUserIds as $userId) {
            Notification::notify(
                $userId,
                'new_assignment',
                "New Assignment: {$assignment->title}",
                "Deadline: {$assignment->deadline->format('M d, Y h:i A')}",
                route('subjects.show', $subject)
            );
        }

        ActivityLog::log('assignment_created', $assignment);

        return redirect()->back()->with('message', "Assignment '{$assignment->title}' created.");
    }

    /**
     * Update assignment.
     */
    public function update(Request $request, Assignment $assignment)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'deadline' => 'required|date',
            'max_grade' => 'required|integer|min:1|max:1000',
            'allow_late' => 'boolean',
            'late_penalty_percent' => 'integer|min:0|max:100',
            'allow_resubmit' => 'boolean',
            'rubric' => 'nullable|string',
            'is_published' => 'boolean',
            'attachment' => 'nullable|file|max:10240',
            'type' => 'sometimes|in:standard,code',
            'code_language' => 'nullable|string|max:30',
        ]);

        if ($request->hasFile('attachment')) {
            if ($assignment->attachment_path) {
                Storage::disk('public')->delete($assignment->attachment_path);
            }
            $validated['attachment_path'] = $request->file('attachment')
                ->store("assignments/{$assignment->subject_id}", 'public');
        }
        $originalDeadline = $assignment->deadline;

        $assignment->update($validated);

        if ($originalDeadline && $assignment->deadline && $originalDeadline->ne($assignment->deadline)) {
            // Re-evaluate late status for all submissions against the new deadline
            foreach ($assignment->submissions as $sub) {
                if ($sub->submitted_at) {
                    $sub->update([
                        'is_late' => $sub->submitted_at->gt($assignment->deadline),
                    ]);
                }
            }
        }

        return redirect()->back()->with('message', 'Assignment updated successfully.');
    }

    /**
     * Student submits an assignment.
     */
    public function submit(Request $request, Assignment $assignment)
    {
        $user = auth()->user();

        // Check RBAC access
        if (! $user->canAccessSubject($assignment->subject)) {
            abort(403, 'You do not have access to this assignment.');
        }

        // Check for existing submission
        $existing = Submission::where('assignment_id', $assignment->id)
            ->where('user_id', $user->id)
            ->first();

        if ($existing && ! $assignment->allow_resubmit) {
            return redirect()->back()->withErrors(['submit' => 'Resubmission is not allowed for this assignment.']);
        }

        // Check deadline hard lock
        if ($assignment->deadline->isPast() && ! $assignment->allow_late) {
            return redirect()->back()->withErrors(['submit' => 'The submission deadline has passed and late submissions are locked by the professor.']);
        }

        $request->validate([
            'file' => 'nullable|file|max:20480',
            'files' => 'nullable|array|max:10',
            'files.*' => 'file|max:20480',
            'text_content' => 'nullable|string|max:200000',
            'code_language' => 'nullable|string|max:30',
        ]);

        $uploads = array_values(array_filter(array_merge((array) $request->file('files', []), [$request->file('file')])));
        if (! $uploads && blank($request->text_content)) {
            return redirect()->back()->withErrors(['submit' => 'Attach at least one file or write your answer.']);
        }

        $data = [
            'assignment_id' => $assignment->id,
            'user_id' => $user->id,
            'text_content' => $request->text_content,
            'code_language' => $assignment->type === 'code' ? ($request->code_language ?: $assignment->code_language) : null,
            'status' => 'pending',
            'is_late' => $assignment->deadline->isPast(),
            'submitted_at' => now(),
        ];

        // Replace the previous upload set only when new files were sent.
        if ($uploads) {
            if ($existing) {
                Storage::disk('public')->delete(array_filter([$existing->file_path, ...$existing->files()->pluck('path')]));
                $existing->files()->delete();
            }
            $stored = array_map(fn ($file) => [
                'path' => $file->store("submissions/{$assignment->id}", 'public'),
                'name' => $file->getClientOriginalName(),
                'mime' => $file->getMimeType(),
                'size' => $file->getSize(),
            ], $uploads);
            // The first file stays on the submission itself for existing screens and tools.
            $data['file_path'] = $stored[0]['path'];
            $data['file_name'] = $stored[0]['name'];
        }

        $submission = $existing ? tap($existing)->update($data) : Submission::create($data);
        if ($uploads) {
            $submission->files()->createMany($stored);
        }

        ActivityLog::log('assignment_submitted', $assignment);

        $staff = User::where('role', 'admin')->pluck('id')
            ->merge($assignment->subject->teachers()->pluck('users.id'));
        foreach ($staff as $staffId) {
            Notification::notify(
                $staffId,
                'new_submission',
                "New Submission: {$assignment->title}",
                "{$user->name} submitted their assignment.",
                route('admin.assignments.submissions', $assignment)
            );
        }

        return redirect()->back()->with('message', 'Assignment submitted successfully.');
    }

    public function showFile(\App\Models\SubmissionFile $file)
    {
        $user = auth()->user();
        $submission = $file->submission;
        abort_unless(
            $submission->user_id === $user->id || $user->managesSubject($submission->assignment?->subject_id),
            403
        );
        abort_unless(Storage::disk('public')->exists($file->path), 404);

        // Only raster images and PDFs may render in the browser; everything else downloads.
        $inline = ($file->is_image || $file->mime === 'application/pdf') && ! request()->boolean('download');

        return response()->file(Storage::disk('public')->path($file->path), [
            'Content-Type' => $inline ? $file->mime : 'application/octet-stream',
            'Content-Disposition' => \Symfony\Component\HttpFoundation\HeaderUtils::makeDisposition(
                $inline ? 'inline' : 'attachment', str_replace(['/', '\\'], '_', $file->name), str_replace(['%', '/', '\\'], '_', \Illuminate\Support\Str::ascii($file->name)) ?: 'file'
            ),
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function submissions(Assignment $assignment)
    {
        $assignment->load([
            'subject:id,title,code',
            'submissions' => fn ($q) => $q->with([
                'files',
                'user:id,name,email,student_id_no,avatar_path',
                'pendingAgentAction.agent:id,name',
                'agentAction.agent:id,name',
            ])->latest('submitted_at'),
        ]);

        // Agent grading proposals are reviewed by the admin only.
        if (! auth()->user()->isAdmin()) {
            $assignment->submissions->each->setRelation('pendingAgentAction', null);
        }

        // Get list of enrolled students who haven't submitted
        $submittedUserIds = $assignment->submissions->pluck('user_id');
        $missingStudents = $assignment->subject->activeStudents()
            ->whereNotIn('users.id', $submittedUserIds)
            ->get(['users.id', 'users.name', 'users.email', 'users.student_id_no']);

        return Inertia::render('Admin/Assignments/Submissions', [
            'assignment' => $assignment,
            'submissions' => $assignment->submissions,
            'missingStudents' => $missingStudents,
        ]);
    }

    /**
     * Grade a submission.
     */
    public function grade(Request $request, Submission $submission)
    {
        $validated = $request->validate([
            'grade' => "required|integer|min:0|max:{$submission->assignment->max_grade}",
            'feedback' => 'nullable|string',
            'ocr_text' => 'nullable|string',
            'ai_probability' => 'nullable|numeric',
            'ai_verdict' => 'nullable|string',
        ]);

        $submission->update([
            'grade' => $validated['grade'],
            'feedback' => $validated['feedback'] ?? null,
            'ocr_text' => $validated['ocr_text'] ?? $submission->ocr_text,
            'ai_probability' => $validated['ai_probability'] ?? $submission->ai_probability,
            'ai_verdict' => $validated['ai_verdict'] ?? $submission->ai_verdict,
            'status' => 'graded',
            'graded_at' => now(),
            'graded_by' => auth()->id(),
        ]);

        // If there was a pending agent proposal for this submission, mark it approved
        if ($submission->pendingAgentAction) {
            $submission->pendingAgentAction->update([
                'status' => 'approved',
                'reviewed_by' => auth()->id(),
                'reviewed_at' => now(),
                'applied_at' => now(),
            ]);
            $submission->update(['agent_action_id' => $submission->pendingAgentAction->id]);
        }

        // Notify student
        Notification::notify(
            $submission->user_id,
            'assignment_graded',
            "Assignment Graded: {$submission->assignment->title}",
            "You scored {$validated['grade']}/{$submission->assignment->max_grade}.",
            route('subjects.show', $submission->assignment->subject_id)
        );

        ActivityLog::log('submission_graded', $submission, [
            'grade' => $validated['grade'],
        ]);

        return redirect()->back()->with('message', 'Submission graded.');
    }

    /**
     * Delete an assignment.
     */
    public function destroy(Assignment $assignment)
    {
        ActivityLog::log('assignment_deleted', $assignment);
        $assignment->delete();

        return redirect()->back()->with('message', 'Assignment deleted.');
    }

    /**
     * View or download a student's uploaded submission file.
     */
    public function file(Submission $submission)
    {
        $user = auth()->user();

        // Students can only view their own submission file; Admins can view any submission
        if (! $user->managesSubject($submission->assignment?->subject_id) && $submission->user_id !== $user->id) {
            abort(403, 'Unauthorized access to submission file.');
        }

        if (! $submission->file_path) {
            abort(404, 'No file was uploaded for this submission.');
        }

        $cleanPath = ltrim(str_replace('\\', '/', $submission->file_path), '/');
        $cleanPath = preg_replace('#^/?(public/|storage/)?#', '', $cleanPath);

        $candidates = [
            storage_path('app/public/'.$cleanPath),
            public_path('storage/'.$cleanPath),
            storage_path('app/'.$cleanPath),
            public_path($cleanPath),
        ];

        $filePath = null;
        foreach ($candidates as $cand) {
            if (file_exists($cand) && ! is_dir($cand)) {
                $filePath = $cand;
                break;
            }
        }

        if (! $filePath) {
            abort(404, 'File not found on storage.');
        }

        $extension = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));
        $mimeTypes = [
            'jpg' => 'image/jpeg',
            'jpeg' => 'image/jpeg',
            'png' => 'image/png',
            'gif' => 'image/gif',
            'webp' => 'image/webp',
            'svg' => 'image/svg+xml',
            'bmp' => 'image/bmp',
            'heic' => 'image/heic',
            'tiff' => 'image/tiff',
            'tif' => 'image/tiff',
            'pdf' => 'application/pdf',
            'txt' => 'text/plain',
            'doc' => 'application/msword',
            'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'zip' => 'application/zip',
        ];

        $mime = $mimeTypes[$extension] ?? (@mime_content_type($filePath) ?: 'application/octet-stream');
        $fileName = $submission->file_name ?: basename($filePath);
        $isDownload = request()->boolean('download');
        $disposition = $isDownload ? 'attachment' : 'inline';

        return response()->file($filePath, [
            'Content-Type' => $mime,
            'Content-Disposition' => "{$disposition}; filename=\"{$fileName}\"",
            'Cache-Control' => 'public, max-age=86400',
        ]);
    }

    /**
     * View or download an assignment reference attachment.
     */
    public function attachment(Assignment $assignment)
    {
        $user = auth()->user();

        if (! $user->canAccessSubject($assignment->subject)) {
            abort(403, 'Unauthorized access to assignment attachment.');
        }

        if (! $assignment->attachment_path) {
            abort(404, 'No attachment associated with this assignment.');
        }

        $cleanPath = ltrim(str_replace('\\', '/', $assignment->attachment_path), '/');
        $cleanPath = preg_replace('#^/?(public/|storage/)?#', '', $cleanPath);

        $candidates = [
            storage_path('app/public/'.$cleanPath),
            public_path('storage/'.$cleanPath),
            storage_path('app/'.$cleanPath),
            public_path($cleanPath),
        ];

        $filePath = null;
        foreach ($candidates as $cand) {
            if (file_exists($cand) && ! is_dir($cand)) {
                $filePath = $cand;
                break;
            }
        }

        if (! $filePath) {
            abort(404, 'Attachment file not found on storage.');
        }

        $extension = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));
        $mimeTypes = [
            'jpg' => 'image/jpeg',
            'jpeg' => 'image/jpeg',
            'png' => 'image/png',
            'gif' => 'image/gif',
            'webp' => 'image/webp',
            'svg' => 'image/svg+xml',
            'bmp' => 'image/bmp',
            'heic' => 'image/heic',
            'tiff' => 'image/tiff',
            'tif' => 'image/tiff',
            'pdf' => 'application/pdf',
            'txt' => 'text/plain',
            'doc' => 'application/msword',
            'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'zip' => 'application/zip',
        ];

        $mime = $mimeTypes[$extension] ?? (@mime_content_type($filePath) ?: 'application/octet-stream');
        $fileName = basename($filePath);
        $isDownload = request()->boolean('download');
        $disposition = $isDownload ? 'attachment' : 'inline';

        return response()->file($filePath, [
            'Content-Type' => $mime,
            'Content-Disposition' => "{$disposition}; filename=\"{$fileName}\"",
            'Cache-Control' => 'public, max-age=86400',
        ]);
    }
}
