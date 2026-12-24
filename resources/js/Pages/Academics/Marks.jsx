import { tr } from '@/i18n/tr';
import Panel, { Errors, button, card, input, td, th } from '@/Components/Panel';
import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const automatic = ['assignments', 'attendance'];

export default function Marks({ subject, components, students }) {
    const { errors } = usePage().props;
    const [edits, setEdits] = useState({});
    const [saving, setSaving] = useState(false);
    const editable = components.filter((c) => !automatic.includes(c.type));

    const save = () => {
        const scores = Object.entries(edits).map(([key, value]) => {
            const [component_id, user_id] = key.split(':').map(Number);
            return { component_id, user_id, score: value === '' ? null : value };
        });
        setSaving(true);
        router.put(route('teaching.marks.update', subject.id), { scores }, {
            preserveScroll: true,
            onSuccess: () => setEdits({}),
            onFinish: () => setSaving(false),
        });
    };

    return (
        <Panel
            title={tr("Marks · {0}", subject.title)}
            subtitle={tr("Total {0}. Assignment and attendance marks are calculated automatically.", subject.total_mark)}
            back={route('admin.subjects.show', subject.id)}
            actions={editable.length > 0 && (
                <button className={button} disabled={saving || !Object.keys(edits).length} onClick={save}>{tr("Save marks")}</button>
            )}
        >
            <Errors errors={errors} />
            {components.length === 0 ? (
                <div className={`${card} p-8 text-center text-sm text-slate-500`}>{tr("The university representative or the administrator has not set the mark sections for this subject yet.")}</div>
            ) : (
                <div className={`${card} overflow-x-auto`}>
                    <table className="w-full">
                        <thead>
                            <tr>
                                <th className={th}>{tr("Student")}</th>
                                {components.map((c) => <th key={c.id} className={th}>{tr(c.name)} / {c.marks}</th>)}
                                <th className={th}>{tr("Total")}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {students.map((s) => (
                                <tr key={s.id}>
                                    <td className={td}>
                                        <p className="font-bold">{s.name}</p>
                                        <p className="text-xs text-slate-500">{s.student_id_no}</p>
                                    </td>
                                    {components.map((c) => (
                                        <td key={c.id} className={td}>
                                            {automatic.includes(c.type) ? (
                                                s.scores[c.id] ?? <span className="text-slate-400">{tr("pending")}</span>
                                            ) : (
                                                <input
                                                    type="number" min="0" max={c.marks} step="0.25"
                                                    aria-label={tr("{0} for {1}", c.name, s.name)}
                                                    className={`${input} w-24`}
                                                    value={edits[`${c.id}:${s.id}`] ?? s.scores[c.id] ?? ''}
                                                    onChange={(e) => setEdits({ ...edits, [`${c.id}:${s.id}`]: e.target.value })}
                                                />
                                            )}
                                        </td>
                                    ))}
                                    <td className={`${td} font-black`}>{s.total}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {students.length === 0 && <p className="p-6 text-center text-sm text-slate-500">{tr("No students in this subject yet.")}</p>}
                </div>
            )}
        </Panel>
    );
}
