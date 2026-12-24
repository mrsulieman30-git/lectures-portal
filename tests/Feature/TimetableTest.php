<?php

namespace Tests\Feature;

use App\Models\AcademicEvent;
use App\Models\ClassTime;
use App\Models\Semester;
use App\Models\Subject;
use App\Models\University;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TimetableTest extends TestCase
{
    use RefreshDatabase;

    private Subject $subject;

    protected function setUp(): void
    {
        parent::setUp();
        config(['portal.academics' => true]);
        $uni = University::create(['name' => 'Bahri', 'slug' => 'bahri']);
        $semester = Semester::create(['name' => 'Batch 7', 'university_id' => $uni->id]);
        $this->subject = Subject::create(['title' => 'Genomics', 'university_id' => $uni->id, 'semester_id' => $semester->id]);
    }

    private function user(string $role): User
    {
        return User::factory()->create(['role' => $role, 'status' => 'approved']);
    }

    public function test_admin_manages_classes_and_dates(): void
    {
        $teacher = $this->user('teacher');
        $this->actingAs($this->user('admin'));

        $slot = ['subject_id' => $this->subject->id, 'teacher_id' => $teacher->id, 'weekday' => 2, 'starts_at' => '18:00', 'ends_at' => '20:00', 'kind' => 'theory'];
        $this->post('/timetable/classes', $slot)->assertSessionHasNoErrors();
        $this->assertTrue($this->subject->teachers()->whereKey($teacher->id)->exists());

        $id = ClassTime::first()->id;
        $this->put("/timetable/classes/{$id}", ['ends_at' => '17:00'] + $slot)->assertSessionHasErrors('ends_at');
        $this->delete("/timetable/classes/{$id}")->assertRedirect();
        $this->assertSame(0, ClassTime::count());

        $this->post('/timetable/events', ['title' => 'Exams begin', 'starts_on' => '2027-03-15'])->assertSessionHasNoErrors();
        $this->assertSame(1, AcademicEvent::count());
        $this->get('/timetable')->assertOk();
    }

    public function test_others_can_read_but_not_change(): void
    {
        foreach (['student', 'teacher', 'university'] as $role) {
            $this->actingAs($this->user($role));
            $this->get('/timetable')->assertOk();
            $this->post('/timetable/events', ['title' => 'x', 'starts_on' => '2027-01-01']);
        }

        $this->assertSame(0, AcademicEvent::count());
    }
}
