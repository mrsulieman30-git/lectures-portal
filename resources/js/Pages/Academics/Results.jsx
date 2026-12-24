import Panel, { card, td, th } from '@/Components/Panel';
import { Link } from '@inertiajs/react';

export default function Results({ subjects }) {
    return (
        <Panel title="Marks & Results" subtitle="Set each subject's mark sections. The university representative releases the results.">
            <div className={`${card} overflow-x-auto`}>
                <table className="w-full">
                    <thead><tr>{['Subject', 'Semester', 'Total mark', 'Sections', 'Status'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                        {subjects.map((s) => (
                            <tr key={s.id}>
                                <td className={td}><Link className="font-bold text-[#ff5e36]" href={route('results.show', s.id)}>{s.code} · {s.title}</Link></td>
                                <td className={td}>{s.semester}</td>
                                <td className={td}>{s.total_mark}</td>
                                <td className={td}>{s.sections || 'Not set'}</td>
                                <td className={td}>{s.released ? `Released to ${s.released}` : 'Not released'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {subjects.length === 0 && <p className="p-6 text-center text-sm text-slate-500">No subjects yet. The administrator adds subjects first.</p>}
            </div>
        </Panel>
    );
}
