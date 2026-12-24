import { Download, FileText } from 'lucide-react';

/** All files of a submission: thumbnails for images, rows for everything else. */
export default function SubmissionFiles({ files = [] }) {
    if (!files.length) return null;

    return (
        <div className="flex flex-wrap gap-2">
            {files.map((f) => (f.is_image ? (
                <a key={f.id} href={f.url} target="_blank" rel="noreferrer" title={f.name}>
                    <img src={f.url} alt={f.name} className="h-28 w-28 rounded-xl border border-slate-200 dark:border-white/10 object-cover" />
                </a>
            ) : (
                <a key={f.id} href={f.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-white/10 px-3 py-2 text-xs font-bold">
                    <FileText className="w-4 h-4 text-[#ff5e36]" /><span className="break-all">{f.name}</span><Download className="w-4 h-4" />
                </a>
            )))}
        </div>
    );
}
