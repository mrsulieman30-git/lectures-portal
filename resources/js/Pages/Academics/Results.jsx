import { tr } from '@/i18n/tr';
import Panel, { card, td, th } from '@/Components/Panel';
import { Link } from '@inertiajs/react';

export default function Results({ subjects }) {
    return (
        <Panel title={tr("Marks & Results")} subtitle={tr("Set each subject's mark sections. The university representative releases the results.")}>
            <div className={`${card} overflow-x-auto`}>
                <table className="w-full">
                    <thead><tr>{[tr("Subject"), tr("Semester"), tr("Total mark"), tr("Sections"), tr("Status")].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                        {subjects.map((s) => (
                            <tr key={s.id}>
                                <td className={td}><Link className="font-bold text-brand" href={route('results.show', s.id)}>{[s.code, s.title].filter(Boolean).join(' · ')}</Link></td>
                                <td className={td}>{s.semester}</td>
                                <td className={td}>{s.total_mark}</td>
                                <td className={td}>{s.sections || tr("Not set")}</td>
                                <td className={td}>{s.released ? tr("Released to {0}", s.released) : tr("Not released")}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {subjects.length === 0 && <p className="p-6 text-center text-sm text-slate-500">{tr("No subjects yet. The administrator adds subjects first.")}</p>}
            </div>
        </Panel>
    );
}
