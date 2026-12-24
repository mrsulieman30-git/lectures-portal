import { tr } from '@/i18n/tr';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export const card = 'rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 shadow-sm';
export const input = 'rounded-xl border-slate-300 dark:border-white/15 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:border-brand focus:ring-brand';
export const button = 'inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand hover:bg-brand-dark px-4 py-2 text-sm font-bold text-white disabled:opacity-50';
export const ghost = 'inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-white/15 px-3 py-2 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800';
export const th = 'px-3 py-2 text-start text-xs font-bold uppercase tracking-wide text-slate-500 whitespace-nowrap';
export const td = 'px-3 py-2 text-sm whitespace-nowrap';

export default function Panel({ title, subtitle, back, actions, children }) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        {back && <Link href={back} className="text-xs font-bold text-brand">{tr("← Back")}</Link>}
                        <h1 className="text-xl font-black text-slate-900 dark:text-white">{title}</h1>
                        {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
                    </div>
                    <div className="flex flex-wrap gap-2">{actions}</div>
                </div>
            }
        >
            <Head title={title} />
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-5">{children}</div>
        </AuthenticatedLayout>
    );
}

export function Errors({ errors }) {
    const list = Object.values(errors || {});
    return list.length ? (
        <div className="rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm font-semibold text-rose-700 dark:text-rose-300">
            {list.map((e) => <p key={e}>{e}</p>)}
        </div>
    ) : null;
}
