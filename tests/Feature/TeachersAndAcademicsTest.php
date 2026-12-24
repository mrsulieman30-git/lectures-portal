<?php

namespace Tests\Feature;

use App\Models\Assignment;
use App\Models\Message;
use App\Models\ResultRelease;
use App\Models\Semester;
use App\Models\Subject;
use App\Models\Submission;
use App\Models\University;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class TeachersAndAcademicsTest extends TestCase
{
    use RefreshDatabase;

    private Subject $subject;

    private Subject $other;

    private User $teacher;

    private User $student;

    private User $rep;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        config(['portal.academics' => true]);
        Storage::fake('public');
        Storage::fake('local');

        $university = University::create(['name' => 'U', 'slug' => 'u', 'is_active' => true]);
        $semester = Semester::create(['name' => 'S1', 'university_id' => $university->id, 'is_active' => true]);
        $make = fn ($code) => Subject::create([
            'title' => $code, 'code' => $code, 'slug' => $code, 'university_id' => $university->id,
            'semester_id' => $semester->id, 'color' => '#000000', 'is_active' => true,
        ]);
        $this->subject = $make('BIO1');
        $this->other = $make('BIO2');
        $user = fn ($role) => User::factory()->create([
            'role' => $role, 'status' => 'approved', 'university_id' => $university->id, 'semester_id' => $semester->id,
        ]);
        [$this->teacher, $this->student, $this->rep, $this->admin] = [$user('teacher'), $user('student'), $user('university'), $user('admin')];
        $this->subject->teachers()->attach($this->teacher);
        $this->subject->enrollments()->create(['user_id' => $this->student->id, 'status' => 'active', 'enrolled_at' => now()]);
    }

    private function assignment(array $extra = []): Assignment
    {
        return Assignment::create($extra + [
            'title' => 'A', 'subject_id' => $this->subject->id, 'deadline' => now()->addDay(),
            'max_grade' => 50, 'is_published' => true, 'allow_late' => true,
        ]);
    }

    public function test_teacher_controls_only_assigned_subjects(): void
    {
        $this->actingAs($this->teacher);
        $payload = ['title' => 'HW', 'description' => 'd', 'deadline' => now()->addWeek()->toDateTimeString(), 'max_grade' => 20, 'type' => 'code', 'code_language' => 'python'];

        $this->get(route('admin.subjects.show', $this->subject))->assertOk();
        $this->get(route('admin.subjects.show', $this->other))->assertForbidden();
        $this->post(route('admin.assignments.store', $this->subject), $payload)->assertSessionHasNoErrors()->assertRedirect();
        $this->post(route('admin.assignments.store', $this->other), $payload)->assertForbidden();
        $this->post(route('admin.links.store', $this->subject), ['title' => 'Lesson', 'url' => 'https://example.com/v'])->assertRedirect();
        $this->post(route('admin.links.store', $this->subject), ['title' => 'Bad', 'url' => 'javascript:alert(1)'])->assertSessionHasErrors('url');
        $this->post(route('admin.links.store', $this->other), ['title' => 'x', 'url' => 'https://example.com'])->assertForbidden();
        // Moving work into a subject they do not teach is refused.
        $assignment = $this->assignment();
        $this->patch(route('admin.assignments.update', $assignment), $payload + ['subject_id' => $this->other->id])->assertForbidden();
        // Administration stays with the admin.
        $this->get(route('admin.users'))->assertForbidden();
        $this->delete(route('admin.subjects.destroy', $this->subject))->assertForbidden();
        $this->put(route('admin.subjects.teachers', $this->subject), ['teacher_ids' => []])->assertForbidden();
    }

    public function test_student_submits_several_images_and_code(): void
    {
        $assignment = $this->assignment(['type' => 'code', 'code_language' => 'python']);

        $this->actingAs($this->student)->post(route('assignments.submit', $assignment), [
            'files' => [UploadedFile::fake()->image('1.jpg'), UploadedFile::fake()->image('2.png')],
            'text_content' => 'print("hi")',
        ])->assertSessionHasNoErrors();

        $submission = Submission::firstOrFail();
        $this->assertCount(2, $submission->files);
        $this->assertSame('python', $submission->code_language);
        $file = $submission->files->last();
        $this->actingAs($this->teacher)->get($file->url)->assertOk();
        $this->actingAs(User::factory()->create())->get($file->url)->assertForbidden();
        $this->actingAs($this->teacher)->post(route('admin.submissions.grade', $submission), ['grade' => 40])->assertSessionHasNoErrors();
        $this->assertSame(40, (int) $submission->fresh()->grade);
    }

    public function test_chat_documents_are_private_and_openable(): void
    {
        $this->actingAs($this->student)->post(route('chat.send'), [
            'type' => 'direct', 'target_id' => $this->teacher->id,
            'attachment' => UploadedFile::fake()->create('report.docx', 20),
        ], ['Accept' => 'application/json'])->assertSuccessful();

        $message = Message::firstOrFail();
        $this->assertSame($this->teacher->id, $message->recipient_id);
        $this->actingAs($this->teacher)->get(route('chat.file', $message))->assertOk()->assertDownload('report.docx');
        $this->actingAs(User::factory()->create())->get(route('chat.file', $message))->assertForbidden();
    }

    public function test_marks_scheme_attendance_and_release(): void
    {
        $assignment = $this->assignment(['deadline' => now()->subDay()]);
        Submission::create(['assignment_id' => $assignment->id, 'user_id' => $this->student->id, 'status' => 'graded', 'grade' => 25, 'submitted_at' => now()]);
        $scheme = ['total_mark' => 100, 'components' => [
            ['name' => 'Assignments', 'type' => 'assignments', 'marks' => 20],
            ['name' => 'Final', 'type' => 'exam', 'marks' => 70],
            ['name' => 'Attendance', 'type' => 'attendance', 'marks' => 10],
        ]];

        $this->actingAs($this->teacher)->put(route('results.scheme', $this->subject), $scheme)->assertForbidden();
        $this->actingAs($this->rep)->put(route('results.scheme', $this->subject), ['total_mark' => 90] + $scheme)->assertSessionHasErrors('components');
        $this->actingAs($this->rep)->put(route('results.scheme', $this->subject), $scheme)->assertSessionHasNoErrors();
        $exam = $this->subject->markComponents()->where('type', 'exam')->first();

        // Missing exam mark blocks the release.
        $this->actingAs($this->rep)->post(route('results.release', $this->subject))->assertSessionHasErrors('release');

        $this->actingAs($this->teacher);
        $this->post(route('teaching.attendance.store', $this->subject), ['held_on' => now()->toDateString(), 'records' => [$this->student->id => 'present']])->assertSessionHasNoErrors();
        $score = ['component_id' => $exam->id, 'user_id' => $this->student->id];
        $this->put(route('teaching.marks.update', $this->subject), ['scores' => [$score + ['score' => 71]]])->assertSessionHasErrors('scores');
        $this->put(route('teaching.marks.update', $this->subject), ['scores' => [$score + ['score' => 56]]])->assertSessionHasNoErrors();
        $this->get(route('teaching.marks', $this->other))->assertForbidden();
        $this->get(route('teaching.attendance.export', $this->subject))->assertOk();

        // Only the representative releases, not even the super admin.
        $this->actingAs($this->admin)->post(route('results.release', $this->subject))->assertForbidden();
        $this->actingAs($this->teacher)->post(route('results.release', $this->subject))->assertForbidden();
        $this->actingAs($this->rep)->post(route('results.release', $this->subject))->assertSessionHasNoErrors();

        // 25/50 of 20 marks + 56 exam + full attendance.
        $this->assertEquals(76, ResultRelease::firstOrFail()->total);
        $this->actingAs($this->student)->get(route('results.mine'))->assertOk();
        $this->actingAs($this->student)->get(route('results.index'))->assertForbidden();
        $this->actingAs($this->rep)->get(route('admin.users'))->assertForbidden();
    }

    public function test_academics_are_off_in_the_original_portal(): void
    {
        config(['portal.academics' => false]);

        $this->actingAs($this->admin)->get(route('results.index'))->assertNotFound();
    }
}
