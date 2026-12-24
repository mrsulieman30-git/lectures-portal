import { tr } from '@/i18n/tr';
import Panel, { button, card, ghost } from '@/Components/Panel';
import { Link, usePage } from '@inertiajs/react';

export default function Index({ subjects }) {
    const { portal } = usePage().props;

    return (
        <Panel title={tr("My Subjects")} subtitle={tr("Lessons, assignments, grading and students for the subjects you teach.")}>
            {subjects.length === 0 && (
                <div className={`${card} p-8 text-center text-sm text-slate-500`}>{tr("No subject is assigned to you yet. Ask the administrator to add you as a teacher.")}</div>
            )}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {subjects.map((s) => (
                    <div key={s.id} className={`${card} p-5 space-y-3`}>
                        <div>
                            <p className="text-xs font-bold text-brand">{[s.code, tr(s.semester?.name)].filter(Boolean).join(' · ')}</p>
                            <h2 className="font-black text-slate-900 dark:text-white">{s.title}</h2>
                            <p className="text-xs text-slate-500">{s.teachers.map((t) => t.name).join(', ') || tr("No teacher assigned")}</p>
                        </div>
                        <p className="text-xs text-slate-500">
                            {s.documents_count}{" "}{tr("files ·")}{" "}{s.assignments_count}{" "}{tr("assignments ·")}{" "}{s.active_students_count}{" "}{tr("students")}</p>
                        <div className="flex flex-wrap gap-2">
                            <Link href={route('admin.subjects.show', s.id)} className={button}>{tr("Manage")}</Link>
                            {portal.academics && <Link href={route('teaching.marks', s.id)} className={ghost}>{tr("Marks")}</Link>}
                            {portal.academics && <Link href={route('teaching.attendance', s.id)} className={ghost}>{tr("Attendance")}</Link>}
                        </div>
                    </div>
                ))}
            </div>
        </Panel>
    );
}
