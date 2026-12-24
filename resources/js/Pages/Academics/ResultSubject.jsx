import Panel, { Errors, button, card, ghost, input, td, th } from '@/Components/Panel';
import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const types = { assignments: 'Assignments (automatic)', exam: 'Exam', practical: 'Practical', attendance: 'Attendance (automatic)', other: 'Other' };

export default function ResultSubject({ subject, components, students, releasedAt, canRelease }) {
    const { errors } = usePage().props;
    const [total, setTotal] = useState(subject.total_mark);
    const [rows, setRows] = useState(components);
    const sum = rows.reduce((n, r) => n + Number(r.marks || 0), 0);
    const change = (i, field, value) => setRows(rows.map((r, j) => (i === j ? { ...r, [field]: value } : r)));
    const incomplete = students.filter((s) => !s.complete).length;

    const save = () => router.put(route('results.scheme', subject.id), { total_mark: total, components: rows }, {
        preserveScroll: true,
        onSuccess: (page) => setRows(page.props.components),
    });

    return (
        <Panel title={subject.title} subtitle={subject.code} back={route('results.index')}>
            <Errors errors={errors} />
            <div className={`${card} p-4 space-y-3`}>
                <h2 className="font-black">Mark sections</h2>
                <label className="flex items-center gap-2 text-sm font-bold">
                    Subject total mark
                    <input type="number" min="1" className={`${input} w-28`} value={total} onChange={(e) => setTotal(e.target.value)} />
                </label>
                {rows.map((r, i) => (
                    <div key={r.id ?? `new-${i}`} className="flex flex-wrap gap-2">
                        <input className={`${input} flex-1 min-w-[10rem]`} placeholder="Section name" value={r.name} onChange={(e) => change(i, 'name', e.target.value)} />
                        <select className={input} value={r.type} onChange={(e) => change(i, 'type', e.target.value)}>
                            {Object.entries(types).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                        </select>
                        <input type="number" min="0.5" step="0.5" aria-label="Marks" className={`${input} w-24`} value={r.marks} onChange={(e) => change(i, 'marks', e.target.value)} />
                        <button className={ghost} onClick={() => confirm('Remove this section? Marks entered in it are deleted when you save.') && setRows(rows.filter((_, j) => j !== i))}>Remove</button>
                    </div>
                ))}
                <p className={`text-sm font-bold ${sum === Number(total) ? 'text-emerald-600' : 'text-amber-600'}`}>Sections add up to {sum} of {total}</p>
                <div className="flex flex-wrap gap-2">
                    <button className={ghost} onClick={() => setRows([...rows, { name: '', type: 'exam', marks: Math.max(total - sum, 0) || '' }])}>Add section</button>
                    <button className={button} onClick={save}>Save sections</button>
                </div>
            </div>

            <div className={`${card} overflow-x-auto`}>
                <div className="flex flex-wrap items-center justify-between gap-2 p-4">
                    <div>
                        <h2 className="font-black">Results</h2>
                        <p className="text-xs text-slate-500">
                            {releasedAt ? `Released ${new Date(releasedAt.replace(' ', 'T') + 'Z').toLocaleString()}. Release again after changing marks.` : 'Students cannot see these yet.'}
                            {incomplete > 0 && ` ${incomplete} student(s) have missing marks.`}
                        </p>
                    </div>
                    {canRelease ? (
                        <div className="flex gap-2">
                            {releasedAt && <button className={ghost} onClick={() => confirm('Hide these results from students?') && router.delete(route('results.withdraw', subject.id), { preserveScroll: true })}>Withdraw</button>}
                            <button className={button} disabled={!students.length || !components.length || incomplete > 0} onClick={() => confirm(`Release results to ${students.length} students?`) && router.post(route('results.release', subject.id), {}, { preserveScroll: true })}>
                                {releasedAt ? 'Release again' : 'Release results'}
                            </button>
                        </div>
                    ) : <p className="text-xs font-bold text-slate-500">Only the university representative can release.</p>}
                </div>
                <table className="w-full">
                    <thead>
                        <tr>
                            <th className={th}>Student</th>
                            {components.map((c) => <th key={c.id} className={th}>{c.name} / {c.marks}</th>)}
                            <th className={th}>Total / {subject.total_mark}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                        {students.map((s) => (
                            <tr key={s.id}>
                                <td className={td}>{s.name} <span className="text-xs text-slate-500">{s.student_id_no}</span></td>
                                {components.map((c) => <td key={c.id} className={td}>{s.scores[c.id] ?? <span className="text-slate-400">missing</span>}</td>)}
                                <td className={`${td} font-black`}>{s.total}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Panel>
    );
}
