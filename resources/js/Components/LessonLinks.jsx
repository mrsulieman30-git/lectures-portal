import { tr } from '@/i18n/tr';
import { button, card, ghost, input } from '@/Components/Panel';
import { router, useForm } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';

export default function LessonLinks({ subjectId, links = [], canManage = false }) {
    const form = useForm({ title: '', url: '', description: '' });
    const submit = (e) => {
        e.preventDefault();
        form.post(route('admin.links.store', subjectId), { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <div className="space-y-3">
            {canManage && (
                <form onSubmit={submit} className={`${card} p-4 space-y-2`}>
                    <h3 className="font-black">{tr("Post a lesson link")}</h3>
                    <input className={`${input} w-full`} placeholder={tr("Lesson title")} required value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} />
                    <input className={`${input} w-full`} type="url" placeholder={tr("https://…")} required value={form.data.url} onChange={(e) => form.setData('url', e.target.value)} />
                    <input className={`${input} w-full`} placeholder={tr("Note for students (optional)")} value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} />
                    {Object.values(form.errors).map((m) => <p key={m} className="text-xs font-bold text-rose-600">{m}</p>)}
                    <button className={button} disabled={form.processing}>{tr("Post link")}</button>
                </form>
            )}
            {links.length === 0 && <div className={`${card} p-6 text-center text-sm text-slate-500`}>{tr("No lesson links yet.")}</div>}
            {links.map((l) => (
                <div key={l.id} className={`${card} p-4 flex items-center justify-between gap-3`}>
                    <div className="min-w-0">
                        <a href={l.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 font-bold text-brand">
                            {l.title} <ExternalLink className="w-4 h-4 shrink-0" />
                        </a>
                        {l.description && <p className="text-sm text-slate-600 dark:text-slate-300">{l.description}</p>}
                        <p className="truncate text-xs text-slate-400">{l.url}</p>
                    </div>
                    {canManage && <button className={ghost} onClick={() => confirm(tr("Remove this link?")) && router.delete(route('admin.links.destroy', l.id), { preserveScroll: true })}>{tr("Remove")}</button>}
                </div>
            ))}
        </div>
    );
}
