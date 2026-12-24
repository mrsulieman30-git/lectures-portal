import { tr } from '@/i18n/tr';
import Panel, { card } from '@/Components/Panel';

export default function MyResults({ results }) {
    return (
        <Panel title={tr("My Results")} subtitle={tr("Results released by the university representative.")}>
            {results.length === 0 && <div className={`${card} p-8 text-center text-sm text-slate-500`}>{tr("No results have been released yet.")}</div>}
            <div className="grid gap-4 md:grid-cols-2">
                {results.map((r) => (
                    <div key={r.id} className={`${card} p-5`}>
                        <p className="text-xs font-bold text-brand">{r.subject?.code}</p>
                        <h2 className="font-black">{r.subject?.title}</h2>
                        <p className="my-2 text-3xl font-black">{r.total}<span className="text-base text-slate-500"> / {r.total_mark}</span></p>
                        {r.breakdown.map((b) => (
                            <div key={b.name} className="flex justify-between text-sm py-0.5">
                                <span>{tr(b.name)}</span><span className="font-bold">{b.score} / {b.marks}</span>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </Panel>
    );
}
