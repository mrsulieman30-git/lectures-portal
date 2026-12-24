<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use App\Models\Subject;
use App\Models\SubjectLink;
use Illuminate\Http\Request;

class LessonLinkController extends Controller
{
    public function store(Request $request, Subject $subject)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'url' => 'required|url:http,https|max:2000',
            'description' => 'nullable|string|max:2000',
        ]);
        $subject->links()->create([...$data, 'user_id' => $request->user()->id]);

        foreach ($subject->activeStudents()->pluck('users.id') as $id) {
            Notification::notify($id, 'new_lesson_link', "New lesson link: {$data['title']}", $subject->title, route('subjects.show', $subject));
        }

        return back()->with('message', 'Lesson link posted.');
    }

    public function destroy(SubjectLink $link)
    {
        $link->delete();

        return back()->with('message', 'Link removed.');
    }
}
