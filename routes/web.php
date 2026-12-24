<?php

use App\Http\Controllers\Admin\AgentActionController;
use App\Http\Controllers\Admin\PendingCabinetController;
use App\Http\Controllers\Admin\RecycleBinController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\AssignmentController;
use App\Http\Controllers\TeachingController;
use App\Http\Controllers\ResultController;
use App\Http\Controllers\MarksController;
use App\Http\Controllers\LessonLinkController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\DeviceController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\LibraryController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\NoteController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ScheduleController;
use App\Http\Controllers\SemesterController;
use App\Http\Controllers\SubjectController;
use App\Http\Controllers\UniversityController;
use App\Models\Assignment;
use App\Models\LectureSchedule;
use App\Http\Controllers\PreferenceController;
use App\Http\Controllers\TimetableController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// ─── Public Routes ─────────────────────────────────────────────
Route::get('/', function () {
    if (auth()->check()) {
        return redirect()->route(auth()->user()->homeRoute());
    }

    // The Bahri edition greets visitors with a welcome page; sign-in messages belong on the sign-in screen.
    if (config('portal.academics')) {
        if (session()->hasAny(['status', 'info', 'device_blocked'])) {
            session()->reflash();

            return redirect()->route('login');
        }

        return Inertia::render('Uob/Landing');
    }

    return Inertia::render('Welcome', [
        'canResetPassword' => Route::has('password.request'),
        'status' => session('status'),
        'info' => session('info'),
        'deviceBlocked' => session('device_blocked'),
    ]);
})->name('welcome');

// A public page that can be shared with teachers and students (Bahri edition only).
Route::get('/features', fn () => Inertia::render('Uob/Features'))->middleware('academics')->name('features');

Route::get('/avatar/{user}', [ProfileController::class, 'avatar'])->name('user.avatar');
Route::get('/storage/{path}', [ProfileController::class, 'serveStorage'])->where('path', '.*')->name('storage.serve');
Route::post('/device-change-request', [DeviceController::class, 'submitChangeRequest'])->name('device.request-change');

// ─── Pending Approval Page ─────────────────────────────────────
Route::get('/pending-approval', function () {
    return Inertia::render('PendingApproval');
})->middleware('auth')->name('pending-approval');

// ─── Authenticated + Approved Routes ───────────────────────────
Route::middleware(['auth', 'verified', 'approved'])->group(function () {

    // Dashboard (role-aware)
    Route::get('/dashboard', function () {
        $user = auth()->user();

        if ($user->isStaff()) {
            return redirect()->route($user->homeRoute());
        }

        // Automatically check and upgrade students whose semester end_date has elapsed
        if ($user->semester_id) {
            $studentSem = \App\Models\Semester::find($user->semester_id);
            if ($studentSem && $studentSem->auto_promote && $studentSem->end_date && $studentSem->end_date->isPast() && ! $studentSem->promoted_at) {
                $studentSem->promoteStudents();
                $user->refresh();
            }
        }

        // Auto-enroll student into university subjects if not enrolled yet
        if ($user->university_id && $user->enrollments()->count() === 0) {
            $user->autoEnrollUniversitySubjects();
        }

        // Student dashboard data (accessible subjects via active enrollment OR university affiliation)
        $enrolledSubjects = $user->accessibleSubjects()
            ->with(['university:id,name', 'semester:id,name'])
            ->withCount('documents', 'assignments')
            ->get();

        $upcomingAssignments = Assignment::whereIn('subject_id', $enrolledSubjects->pluck('id'))
            ->where('deadline', '>', now())
            ->published()
            ->orderBy('deadline')
            ->take(5)
            ->with('subject:id,title,color')
            ->get();

        $recentGrades = $user->submissions()
            ->where('status', 'graded')
            ->latest('graded_at')
            ->take(5)
            ->with('assignment:id,title,max_grade,subject_id', 'assignment.subject:id,title')
            ->get();

        $todaySchedules = LectureSchedule::whereIn('subject_id', $enrolledSubjects->pluck('id'))
            ->whereDate('start_time', today())
            ->orderBy('start_time')
            ->with('subject:id,title,color')
            ->get();

        $unreadNotifications = $user->notifications()->unread()->count();

        // The greeting shows the student's university and semester names.
        $user->loadMissing('university:id,name', 'semesterRelation:id,name');

        return Inertia::render('Dashboard', [
            'enrolledSubjects' => $enrolledSubjects,
            'upcomingAssignments' => $upcomingAssignments,
            'recentGrades' => $recentGrades,
            'todaySchedules' => $todaySchedules,
            'unreadNotifications' => $unreadNotifications,
        ]);
    })->name('dashboard');

    // ─── Profile ───────────────────────────────────────────────
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    Route::post('/profile/avatar', [ProfileController::class, 'updateAvatar'])->name('profile.avatar');
    Route::delete('/profile/avatar', [ProfileController::class, 'destroyAvatar'])->name('profile.avatar.destroy');
    Route::post('/profile/name-change', [ProfileController::class, 'requestNameChange'])->name('profile.name-change');

    // ─── Student Subject View ──────────────────────────────────
    Route::get('/subjects/{subject}', [SubjectController::class, 'studentView'])->name('subjects.show');

    // ─── Documents ─────────────────────────────────────────────
    Route::get('/documents/{document}/download', [DocumentController::class, 'download'])->name('documents.download');
    Route::get('/documents/{document}/view', [DocumentController::class, 'view'])->name('documents.view');
    Route::match(['get', 'post'], '/documents/{document}/stream', [DocumentController::class, 'stream'])->name('documents.stream');
    Route::get('/subjects/{subject}/download-pack', [DocumentController::class, 'downloadPack'])->name('subjects.download-pack');
    Route::get('/library', [LibraryController::class, 'index'])->name('library.index');

    // ─── Assignment Submissions ────────────────────────────────
    Route::post('/assignments/{assignment}/submit', [AssignmentController::class, 'submit'])->name('assignments.submit');
    Route::get('/submissions/{submission}/file', [AssignmentController::class, 'file'])->name('submissions.file');
    Route::get('/assignments/{assignment}/attachment', [AssignmentController::class, 'attachment'])->name('assignments.attachment');

    // ─── Schedule & Calendar ───────────────────────────────────
    Route::get('/schedule', [ScheduleController::class, 'index'])->name('schedule.index');
    Route::get('/schedule/events', [ScheduleController::class, 'events'])->name('schedule.events');
    Route::post('/reminders', [ScheduleController::class, 'createReminder'])->name('reminders.store');
    Route::delete('/reminders/{reminder}', [ScheduleController::class, 'deleteReminder'])->name('reminders.destroy');

    // ─── Student Dedicated Notes ──────────────────────────────
    Route::get('/notes', [NoteController::class, 'index'])->name('notes.index');
    Route::post('/notes', [NoteController::class, 'store'])->name('notes.store');
    Route::put('/notes/{note}', [NoteController::class, 'update'])->name('notes.update');
    Route::patch('/notes/{note}/pin', [NoteController::class, 'togglePin'])->name('notes.pin');
    Route::delete('/notes/{note}', [NoteController::class, 'destroy'])->name('notes.destroy');

    // ─── Direct & Class Messaging (AJAX & Real-time Chat) ─────
    Route::get('/chat/channels', [MessageController::class, 'channels'])->name('chat.channels');
    Route::get('/chat/messages', [MessageController::class, 'getThread'])->name('chat.messages');
    Route::post('/chat/send', [MessageController::class, 'send'])->name('chat.send');
    Route::get('/chat/unread-count', [MessageController::class, 'unreadCount'])->name('chat.unread');
    Route::delete('/messages/{message}', [MessageController::class, 'destroy'])->name('messages.destroy');

    // ─── Notifications (AJAX) ──────────────────────────────────
    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount'])->name('notifications.unread-count');
    Route::post('/notifications/{id}/read', [NotificationController::class, 'markRead'])->name('notifications.read');
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead'])->name('notifications.read-all');

    // ─── Teaching staff: admin, or a teacher of that subject ───
    Route::middleware('manages')->prefix('admin')->name('admin.')->group(function () {
        Route::get('/subjects/{subject}', [SubjectController::class, 'show'])->whereNumber('subject')->name('subjects.show');
        Route::post('/subjects/{subject}/updates', [SubjectController::class, 'addUpdate'])->name('subjects.updates.store');
        Route::post('/subjects/{subject}/links', [LessonLinkController::class, 'store'])->name('links.store');
        Route::delete('/links/{link}', [LessonLinkController::class, 'destroy'])->name('links.destroy');

        // Document Management
        Route::post('/subjects/{subject}/documents', [DocumentController::class, 'store'])->name('documents.store');
        Route::patch('/documents/{document}', [DocumentController::class, 'update'])->name('documents.update');
        Route::delete('/documents/{document}', [DocumentController::class, 'destroy'])->name('documents.destroy');
        Route::post('/subjects/{subject}/documents/reorder', [DocumentController::class, 'reorder'])->name('documents.reorder');

        // Assignment Management
        Route::post('/subjects/{subject}/assignments', [AssignmentController::class, 'store'])->name('assignments.store');
        Route::patch('/assignments/{assignment}', [AssignmentController::class, 'update'])->name('assignments.update');
        Route::delete('/assignments/{assignment}', [AssignmentController::class, 'destroy'])->name('assignments.destroy');
        Route::get('/assignments/{assignment}/submissions', [AssignmentController::class, 'submissions'])->name('assignments.submissions');
        Route::post('/submissions/{submission}/grade', [AssignmentController::class, 'grade'])->name('submissions.grade');

        // Schedule Management
        Route::post('/schedule', [ScheduleController::class, 'store'])->name('schedule.store');
        Route::patch('/schedule/{schedule}', [ScheduleController::class, 'update'])->name('schedule.update');
        Route::delete('/schedule/{schedule}', [ScheduleController::class, 'destroy'])->name('schedule.destroy');
    });

    Route::get('/teaching', [TeachingController::class, 'index'])->name('teaching.index');
    Route::get('/submission-files/{file}', [AssignmentController::class, 'showFile'])->name('submission-files.show');
    Route::get('/chat/files/{message}', [MessageController::class, 'file'])->name('chat.file');
    Route::get('/messages', fn () => Inertia::render('Chat/Index'))->name('chat.index');

    // ─── Marks, results and attendance (UOB edition) ───────────
    Route::middleware('academics')->group(function () {
        Route::get('/timetable', [TimetableController::class, 'index'])->name('timetable.index');
        Route::middleware('admin')->prefix('timetable')->name('timetable.')->group(function () {
            Route::post('/classes', [TimetableController::class, 'storeClass'])->name('classes.store');
            Route::put('/classes/{classTime}', [TimetableController::class, 'updateClass'])->name('classes.update');
            Route::delete('/classes/{classTime}', [TimetableController::class, 'destroyClass'])->name('classes.destroy');
            Route::post('/events', [TimetableController::class, 'storeEvent'])->name('events.store');
            Route::put('/events/{event}', [TimetableController::class, 'updateEvent'])->name('events.update');
            Route::delete('/events/{event}', [TimetableController::class, 'destroyEvent'])->name('events.destroy');
        });

        Route::middleware('manages')->prefix('teaching/subjects/{subject}')->name('teaching.')->group(function () {
            Route::get('/marks', [MarksController::class, 'edit'])->name('marks');
            Route::put('/marks', [MarksController::class, 'update'])->name('marks.update');
            Route::get('/attendance', [AttendanceController::class, 'index'])->name('attendance');
            Route::post('/attendance', [AttendanceController::class, 'store'])->name('attendance.store');
            Route::delete('/attendance/{session}', [AttendanceController::class, 'destroy'])->name('attendance.destroy');
            Route::get('/attendance.csv', [AttendanceController::class, 'export'])->name('attendance.export');
        });
        Route::get('/results', [ResultController::class, 'index'])->name('results.index');
        Route::get('/my-results', [ResultController::class, 'mine'])->name('results.mine');
        Route::get('/results/{subject}', [ResultController::class, 'show'])->name('results.show');
        Route::put('/results/{subject}/scheme', [ResultController::class, 'scheme'])->name('results.scheme');
        Route::post('/results/{subject}/release', [ResultController::class, 'release'])->name('results.release');
        Route::delete('/results/{subject}/release', [ResultController::class, 'withdraw'])->name('results.withdraw');
    });

    // ─── Admin Routes ──────────────────────────────────────────
    Route::middleware('admin')->prefix('admin')->name('admin.')->group(function () {

        // Dashboard & Analytics
        Route::get('/dashboard', [AdminController::class, 'dashboard'])->name('dashboard');
        Route::get('/analytics', [AdminController::class, 'analytics'])->name('analytics');

        // User Management
        Route::get('/users', [AdminController::class, 'users'])->name('users');
        Route::put('/users/{user}', [AdminController::class, 'updateUser'])->name('users.update');
        Route::post('/users/{user}/reset-password', [AdminController::class, 'resetPassword'])->name('users.reset-password');
        Route::delete('/users/{user}', [AdminController::class, 'destroyUser'])->name('users.destroy');
        Route::post('/users/{user}/approve', [AdminController::class, 'approveUser'])->name('users.approve');
        Route::post('/users/{user}/reject', [AdminController::class, 'rejectUser'])->name('users.reject');
        Route::post('/users/{user}/approve-name', [AdminController::class, 'approveNameChange'])->name('users.approve-name');
        Route::post('/users/{user}/reject-name', [AdminController::class, 'rejectNameChange'])->name('users.reject-name');
        Route::post('/users/{user}/approve-device', [DeviceController::class, 'approveDevice'])->name('users.approve-device');
        Route::post('/users/{user}/reject-device', [DeviceController::class, 'rejectDevice'])->name('users.reject-device');
        Route::post('/users/{user}/reset-device', [DeviceController::class, 'resetDevice'])->name('users.reset-device');

        // Enrollment Management
        Route::post('/users/sync-enrollments', [AdminController::class, 'syncEnrollments'])->name('users.sync-enrollments');
        Route::post('/enroll', [AdminController::class, 'enrollStudent'])->name('enroll');
        Route::post('/unenroll', [AdminController::class, 'unenrollStudent'])->name('unenroll');

        // University & Semester Management
        Route::resource('universities', UniversityController::class);
        Route::post('/universities/{university}/semesters', [UniversityController::class, 'addSemester'])->name('universities.semesters.store');
        Route::put('/universities/{university}/semesters/{semester}', [UniversityController::class, 'updateSemester'])->name('universities.semesters.update');
        Route::delete('/universities/{university}/semesters/{semester}', [UniversityController::class, 'deleteSemester'])->name('universities.semesters.destroy');
        Route::post('/universities/{university}/semesters/{semester}/promote', [UniversityController::class, 'promoteSemester'])->name('universities.semesters.promote');
        Route::resource('semesters', SemesterController::class)->only(['store', 'update', 'destroy']);

        // Subject Management
        Route::resource('subjects', SubjectController::class)->except('show');
        Route::put('/subjects/{subject}/teachers', [SubjectController::class, 'teachers'])->name('subjects.teachers');
        Route::post('/subjects/{subject}/transfer', [SubjectController::class, 'transfer'])->name('subjects.transfer');
        Route::post('/subjects/{subject}/share', [SubjectController::class, 'share'])->name('subjects.share');
        Route::post('/subjects/{subject}/sync', [SubjectController::class, 'sync'])->name('subjects.sync');
        Route::post('/subjects/{subject}/updates', [SubjectController::class, 'addUpdate'])->name('subjects.updates.store');

        // Recycle Bin (Undo & Trash Management)
        Route::get('/recycle-bin', [RecycleBinController::class, 'index'])->name('recycle-bin.index');
        Route::post('/recycle-bin/restore', [RecycleBinController::class, 'restore'])->name('recycle-bin.restore');
        Route::delete('/recycle-bin/force-delete', [RecycleBinController::class, 'forceDelete'])->name('recycle-bin.force-delete');
        Route::post('/recycle-bin/restore-all', [RecycleBinController::class, 'restoreAll'])->name('recycle-bin.restore-all');
        Route::delete('/recycle-bin/empty', [RecycleBinController::class, 'emptyTrash'])->name('recycle-bin.empty');

        // Pending Cabinet (Staged Documents & Bulk Assignment)
        Route::get('/pending-cabinet', [PendingCabinetController::class, 'index'])->name('pending-cabinet.index');
        Route::post('/pending-cabinet/upload', [PendingCabinetController::class, 'upload'])->name('pending-cabinet.upload');
        Route::post('/pending-cabinet/assign', [PendingCabinetController::class, 'assign'])->name('pending-cabinet.assign');
        Route::post('/pending-cabinet/bulk-schedule', [PendingCabinetController::class, 'bulkSchedule'])->name('pending-cabinet.bulk-schedule');
        Route::post('/pending-cabinet/bulk-delete', [PendingCabinetController::class, 'bulkDelete'])->name('pending-cabinet.bulk-delete');

        Route::post('/library/upload', [LibraryController::class, 'upload'])->name('library.upload');

        // Messages (admin actions)
        Route::post('/messages/{message}/pin', [MessageController::class, 'togglePin'])->name('messages.pin');

        // Agent Approvals & Control Hub (OpenClaw / Human-In-The-Loop)
        Route::get('/agent-actions', [AgentActionController::class, 'index'])->name('agent-actions.index');
        Route::post('/agent-actions/{action}/approve', [AgentActionController::class, 'approve'])->name('agent-actions.approve');
        Route::post('/agent-actions/{action}/reject', [AgentActionController::class, 'reject'])->name('agent-actions.reject');
        Route::post('/agent-actions/batch-approve', [AgentActionController::class, 'batchApprove'])->name('agent-actions.batch-approve');
    });
});

require __DIR__.'/auth.php';

Route::post('/locale', [PreferenceController::class, 'locale'])->name('locale.update');
Route::post('/assistant', [PreferenceController::class, 'assistant'])->middleware('auth')->name('assistant.update');
