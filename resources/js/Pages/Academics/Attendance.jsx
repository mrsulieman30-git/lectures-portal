import { tr, dateLocale } from '@/i18n/tr';
import Panel, { Errors, button, card, ghost, input, td, th } from '@/Components/Panel';
import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const statuses = ['present', 'late', 'absent', 'excused'];
const today = () => new Date().toLocaleDateString('en-CA');

export default function Attendance({ subject, sessions, report }) {
    const { errors } = usePage().props;
    const blank = () => ({
        session_id: null, held_on: today(), topic: '',
        records: Object.fromEntries(report.map((s) => [s.id, 'present'])),
    });
    const [form, setForm] = useState(blank);
    const [saving, setSaving] = useState(false);

    const save = () => {
        setSaving(true);
        router.post(route('teaching.attendance.store', subject.id), form, {
            preserveScroll: true,
            onSuccess: () => setForm(blank()),
            onFinish: () => setSaving(false),
        });
    };

    const edit = (session) => {
        setForm({
            session_id: session.id,
            held_on: session.held_on,
            topic: session.topic || '',
            records: { ...blank().records, ...Object.fromEntries(session.records.map((r) => [r.user_id, r.status])) },
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <Panel
            title={tr("Attendance · {0}", subject.title)}
            back={route('admin.subjects.show', subject.id)}
            actions={<a className={ghost} href={route('teaching.attendance.export', subject.id)}>{tr("Download report (CSV)")}</a>}
        >
            <Errors errors={errors} />
            <div className={`${card} p-4 space-y-3`}>
                <h2 className="font-black">{form.session_id ? tr("Edit session") : tr("Take attendance")}</h2>
                <div className="flex flex-wrap gap-2">
                    <input type="date" className={input} value={form.held_on} onChange={(e) => setForm({ ...form, held_on: e.target.value })} />
                    <input type="text" className={`${input} flex-1 min-w-[12rem]`} placeholder={tr("Lecture topic (optional)")} value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} />
                </div>
                <ul className="divide-y divide-slate-100 dark:divide-white/5">
                    {report.map((s) => (
                        <li key={s.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-2">
                            <span className="text-sm font-bold">{s.name} <span className="font-normal text-slate-500">{s.student_id_no}</span></span>
                            <span className="flex gap-1">
                                {statuses.map((status) => (
                                    <button
                                        key={status} type="button"
                                        aria-pressed={form.records[s.id] === status}
                                        onClick={() => setForm({ ...form, records: { ...form.records, [s.id]: status } })}
                                        className={`rounded-lg px-2.5 py-1 text-xs font-bold capitalize ${form.records[s.id] === status
                                            ? { present: 'bg-emerald-600 text-white', late: 'bg-amber-500 text-white', absent: 'bg-rose-600 text-white', excused: 'bg-slate-600 text-white' }[status]
                                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}
                                    >{tr(status)}</button>
                                ))}
                            </span>
                        </li>
                    ))}
                </ul>
                {report.length === 0 && <p className="text-sm text-slate-500">{tr("No students in this subject yet.")}</p>}
                <div className="flex gap-2">
                    <button className={button} disabled={saving || !report.length} onClick={save}>{tr("Save attendance")}</button>
                    {form.session_id && <button className={ghost} onClick={() => setForm(blank())}>{tr("Cancel")}</button>}
                </div>
            </div>

            <div className={`${card} overflow-x-auto`}>
                <h2 className="px-4 pt-4 font-black">{tr("Report")}</h2>
                <table className="w-full">
                    <thead><tr>{[tr("Student"), tr("Present"), tr("Late"), tr("Absent"), tr("Excused"), tr("Attendance")].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                        {report.map((s) => (
                            <tr key={s.id}>
                                <td className={td}>{s.name}</td><td className={td}>{s.present}</td><td className={td}>{s.late}</td>
                                <td className={td}>{s.absent}</td><td className={td}>{s.excused}</td>
                                <td className={`${td} font-black`}>{s.rate === null ? '-' : `${s.rate}%`}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className={`${card} p-4`}>
                <h2 className="font-black mb-2">{tr("Past sessions (")}{sessions.length})</h2>
                {sessions.map((session) => (
                    <div key={session.id} className="flex items-center justify-between gap-2 py-1.5 text-sm">
                        <span>{session.held_on}{session.topic && ` · ${session.topic}`}</span>
                        <span className="flex gap-2">
                            <button className={ghost} onClick={() => edit(session)}>{tr("Edit")}</button>
                            <button className={ghost} onClick={() => confirm(tr("Delete this attendance session?")) && router.delete(route('teaching.attendance.destroy', [subject.id, session.id]), { preserveScroll: true })}>{tr("Delete")}</button>
                        </span>
                    </div>
                ))}
            </div>
        </Panel>
    );
}
