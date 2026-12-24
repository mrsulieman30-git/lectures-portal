import { tr, dateLocale } from '@/i18n/tr';
import Panel, { button, card, ghost, input } from '@/Components/Panel';
import { usePage } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Download, FileText, Paperclip, Send, Trash2, X } from 'lucide-react';

const MAX = 20 * 1024 * 1024;
const csrf = () => document.querySelector('meta[name="csrf-token"]')?.content;
const isImage = (name) => /\.(jpe?g|png|gif|webp)$/i.test(name || '');
const api = (url, options = {}) => fetch(url, {
    ...options,
    headers: { Accept: 'application/json', 'X-CSRF-TOKEN': csrf(), ...options.headers },
});

/** Turns the channels payload into one labelled list of conversations. */
function conversations(c) {
    const dm = (u, group, unread) => ({ key: `direct-${u.id}`, type: 'direct', id: u.id, title: u.name, group, sub: u.student_id_no, unread: Number(unread?.[u.id] || 0) });
    const list = [];
    if (c.semester_chat) list.push({ key: `semester-${c.semester_chat.id}`, type: 'semester', id: c.semester_chat.id, title: tr(c.semester_chat.title), group: 'Class rooms' });
    (c.semesters || []).forEach((s) => list.push({ key: `semester-${s.id}`, type: 'semester', id: s.id, title: tr(s.name), sub: tr(s.university?.name), group: 'Class rooms' }));
    (c.subjects || []).forEach((s) => list.push({ key: `subject-${s.id}`, type: 'subject', id: s.id, title: s.title, sub: s.code, group: 'Subject rooms' }));
    if (c.professor) list.push(dm(c.professor, 'Teachers', c.unread_counts));
    (c.teachers || []).forEach((u) => list.push(dm(u, 'Teachers', c.unread_counts)));
    (c.classmates || []).forEach((u) => list.push(dm(u, 'Students', c.unread_counts)));
    return list;
}

export default function ChatIndex() {
    const { auth } = usePage().props;
    const [list, setList] = useState(null);
    const [active, setActive] = useState(null);
    const [messages, setMessages] = useState([]);
    const [search, setSearch] = useState('');
    const [text, setText] = useState('');
    const [file, setFile] = useState(null);
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);
    const end = useRef(null);
    const picker = useRef(null);
    const activeKey = useRef(null);
    activeKey.current = active?.key;

    const loadList = useCallback(async () => {
        const res = await api('/chat/channels');
        if (res.ok) setList(conversations(await res.json()));
    }, []);

    const loadThread = useCallback(async (channel) => {
        const res = await api(`/chat/messages?${new URLSearchParams({ type: channel.type, target_id: channel.id })}`);
        const data = res.ok ? await res.json() : null;
        // Ignore a slow reply for a conversation that is no longer open.
        if (data && activeKey.current === channel.key) setMessages(data.messages);
    }, []);

    useEffect(() => { loadList(); }, [loadList]);

    useEffect(() => {
        setMessages([]);
        setError('');
        if (!active) return undefined;
        loadThread(active).then(loadList);
        const timer = setInterval(() => { loadThread(active); loadList(); }, 8000);
        return () => clearInterval(timer);
    }, [active?.key]);

    useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [messages.length]);

    const pick = (f) => {
        if (f && f.size > MAX) return setError(tr("Files must be 20 MB or smaller."));
        setError('');
        setFile(f);
    };

    const send = async (e) => {
        e.preventDefault();
        if (sending || (!text.trim() && !file)) return;
        const body = new FormData();
        body.append('type', active.type);
        body.append('target_id', active.id);
        body.append('content', text.trim());
        if (file) body.append('attachment', file);
        setSending(true);
        setError('');
        try {
            const res = await api('/chat/send', { method: 'POST', body });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(Object.values(data.errors || {})[0]?.[0] || data.error || 'The message was not sent.');
            }
            setText('');
            setFile(null);
            if (picker.current) picker.current.value = '';
            await loadThread(active);
        } catch (err) {
            setError(err.message);
        } finally {
            setSending(false);
        }
    };

    const remove = async (id) => {
        if (!confirm(tr("Delete this message?"))) return;
        const res = await api(`/chat/messages/${id}`, { method: 'DELETE' });
        if (res.ok) loadThread(active);
    };

    const shown = (list || []).filter((c) => `${c.title} ${c.sub || ''}`.toLowerCase().includes(search.toLowerCase()));

    return (
        <Panel title={tr("Messages")}>
            <div className={`${card} grid md:grid-cols-[18rem_1fr] h-[70vh] min-h-[420px] overflow-hidden`}>
                <aside className={`${active ? 'hidden md:flex' : 'flex'} flex-col min-h-0 border-e border-slate-200 dark:border-white/10`}>
                    <input className={`${input} m-3`} placeholder={tr("Search people and rooms")} value={search} onChange={(e) => setSearch(e.target.value)} />
                    <div className="flex-1 overflow-y-auto px-2 pb-2">
                        {list === null && <p className="p-3 text-sm text-slate-500">{tr("Loading…")}</p>}
                        {shown.map((c, i) => (
                            <div key={c.key}>
                                {c.group !== shown[i - 1]?.group && <p className="px-2 pt-3 pb-1 text-xs font-bold uppercase text-slate-400">{tr(c.group)}</p>}
                                <button onClick={() => setActive(c)} className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-start ${active?.key === c.key ? 'bg-brand/15' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                                    <span className="min-w-0">
                                        <span className="block truncate text-sm font-bold">{c.title}</span>
                                        {c.sub && <span className="block truncate text-xs text-slate-500">{c.sub}</span>}
                                    </span>
                                    {c.unread > 0 && <span className="rounded-full bg-brand px-1.5 text-xs font-bold text-white">{c.unread}</span>}
                                </button>
                            </div>
                        ))}
                    </div>
                </aside>

                <section className={`${active ? 'flex' : 'hidden md:flex'} flex-col min-h-0 min-w-0`}>
                    {!active ? (
                        <p className="m-auto text-sm text-slate-500">{tr("Choose a conversation.")}</p>
                    ) : (
                        <>
                            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 p-3">
                                <button className="md:hidden" aria-label={tr("Back to conversations")} onClick={() => setActive(null)}><ArrowLeft className="w-5 h-5" /></button>
                                <div className="min-w-0">
                                    <p className="truncate font-black">{active.title}</p>
                                    <p className="text-xs text-slate-500">{active.type === 'direct' ? tr("Private conversation") : tr("Everyone in this room can read")}</p>
                                </div>
                            </div>
                            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                                {messages.length === 0 && <p className="text-center text-sm text-slate-500">{tr("No messages yet.")}</p>}
                                {messages.map((m) => {
                                    const mine = m.user_id === auth.user.id;
                                    return (
                                        <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`max-w-[85%] rounded-2xl px-3 py-2 ${mine ? 'bg-brand text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                                                {!mine && active.type !== 'direct' && <p className="text-xs font-bold">{m.user.name}</p>}
                                                {m.attachment_url && (isImage(m.attachment_name) ? (
                                                    <a href={m.attachment_url} target="_blank" rel="noreferrer">
                                                        <img src={m.attachment_url} alt={m.attachment_name} className="my-1 max-h-60 rounded-xl" />
                                                    </a>
                                                ) : (
                                                    <a href={m.attachment_url} target="_blank" rel="noreferrer" className={`my-1 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${mine ? 'bg-white/20' : 'bg-white dark:bg-slate-900'}`}>
                                                        <FileText className="w-4 h-4 shrink-0" /><span className="break-all">{m.attachment_name}</span><Download className="w-4 h-4 shrink-0" />
                                                    </a>
                                                ))}
                                                {m.content && (
                                                    <p className="whitespace-pre-wrap break-words text-sm">
                                                        {m.content.split(/(https?:\/\/[^\s]+)/g).map((part, i) => (i % 2
                                                            ? <a key={i} href={part} target="_blank" rel="noreferrer noopener" className="underline break-all">{part}</a>
                                                            : part))}
                                                    </p>
                                                )}
                                                <p className="mt-0.5 flex items-center justify-end gap-2 text-[11px] opacity-70">
                                                    {new Date(m.created_at).toLocaleString(dateLocale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                                    {(mine || auth.user.role === 'admin') && <button aria-label={tr("Delete message")} onClick={() => remove(m.id)}><Trash2 className="w-3 h-3" /></button>}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={end} />
                            </div>
                            <form onSubmit={send} className="border-t border-slate-200 dark:border-white/10 p-2 space-y-2">
                                {error && <p className="text-xs font-bold text-rose-600">{error}</p>}
                                {file && (
                                    <p className="flex items-center gap-2 text-xs font-bold">
                                        <FileText className="w-4 h-4" /><span className="truncate">{file.name}</span>
                                        <button type="button" aria-label={tr("Remove attachment")} onClick={() => { setFile(null); picker.current.value = ''; }}><X className="w-4 h-4" /></button>
                                    </p>
                                )}
                                <div className="flex gap-2">
                                    <input ref={picker} type="file" className="hidden" onChange={(e) => pick(e.target.files[0])} />
                                    <button type="button" className={ghost} aria-label={tr("Attach a file or image")} onClick={() => picker.current.click()}><Paperclip className="w-4 h-4" /></button>
                                    <input className={`${input} flex-1 min-w-0`} placeholder={tr("Write a message")} value={text} onChange={(e) => setText(e.target.value)} />
                                    <button className={button} disabled={sending} aria-label={tr("Send")}><Send className="w-4 h-4" /></button>
                                </div>
                            </form>
                        </>
                    )}
                </section>
            </div>
        </Panel>
    );
}
