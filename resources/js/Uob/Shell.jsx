import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Award, BarChart3, BookOpen, Bot, Building2, CalendarDays, ClipboardList, FolderCheck, GraduationCap, Home,
    LogOut, Menu, MessageCircle, NotebookPen, Trash2, UserRound, Users, X,
} from 'lucide-react';
import NotificationBell from '@/Components/NotificationBell';
import { Brand, InstallButton, ThemeButton } from '@/Uob/ui';

// [route, label, icon, active pattern]. The first four also form the phone tab bar.
const MENU = {
    admin: [
        ['admin.dashboard', 'Home', Home], ['admin.subjects.index', 'Subjects', BookOpen, 'admin.subjects.*'], ['admin.users', 'People', Users],
        ['chat.index', 'Messages', MessageCircle], ['teaching.index', 'Teaching', GraduationCap, 'teaching.*'], ['results.index', 'Results', Award, 'results.*'],
        ['schedule.index', 'Schedule', CalendarDays], ['library.index', 'Library', BookOpen], ['notes.index', 'Notes', NotebookPen],
        ['admin.universities.index', 'University', Building2, 'admin.universities.*'], ['admin.pending-cabinet.index', 'Pending files', FolderCheck],
        ['admin.agent-actions.index', 'Agent approvals', Bot], ['admin.analytics', 'Analytics', BarChart3], ['admin.recycle-bin.index', 'Recycle bin', Trash2],
    ],
    teacher: [
        ['teaching.index', 'My subjects', GraduationCap, 'teaching.*'], ['schedule.index', 'Schedule', CalendarDays], ['chat.index', 'Messages', MessageCircle],
        ['profile.edit', 'Profile', UserRound],
    ],
    university: [
        ['results.index', 'Results', Award, 'results.*'], ['chat.index', 'Messages', MessageCircle], ['profile.edit', 'Profile', UserRound],
    ],
    student: [
        ['dashboard', 'Home', Home], ['results.mine', 'Results', Award], ['chat.index', 'Messages', MessageCircle], ['schedule.index', 'Schedule', CalendarDays],
        ['library.index', 'Library', BookOpen], ['notes.index', 'Notes', ClipboardList],
    ],
};

export default function Shell({ header, children, toast, onCloseToast }) {
    const { auth, recycleBinCount = 0, pendingCabinetCount = 0 } = usePage().props;
    const user = auth.user;
    const [more, setMore] = useState(false);
    const items = MENU[user.role] || MENU.student;
    const badges = { 'admin.recycle-bin.index': recycleBinCount, 'admin.pending-cabinet.index': pendingCabinetCount };
    const active = ([name, , , pattern]) => route().current(pattern || name);

    const link = (item) => {
        const [name, label, Icon] = item;
        const on = active(item);
        return (
            <Link key={name} href={route(name)} onClick={() => setMore(false)} aria-current={on ? 'page' : undefined}
                className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${on ? 'bg-slate-200 dark:bg-slate-700' : 'hover:bg-slate-200/60 dark:hover:bg-slate-700/60'}`}>
                {on && <span className="absolute left-0 h-4 w-[3px] rounded-full bg-teal-600 dark:bg-teal-400" />}
                <Icon className={`h-[18px] w-[18px] ${on ? 'u-accent' : 'u-muted'}`} />
                <span className="flex-1">{label}</span>
                {badges[name] > 0 && <span className="rounded-full bg-teal-700 px-1.5 text-xs text-white">{badges[name]}</span>}
            </Link>
        );
    };

    const account = (
        <div className="space-y-1 border-t pt-3" style={{ borderColor: 'var(--line)' }}>
            <InstallButton className="u-btn u-btn-plain w-full !min-h-[38px] !text-sm" />
            <Link href={route('profile.edit')} className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-slate-200/60 dark:hover:bg-slate-700/60">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-700 text-sm font-bold text-white">{user.name?.charAt(0).toUpperCase()}</span>
                <span className="min-w-0 leading-tight">
                    <span className="block truncate text-sm font-semibold">{user.name}</span>
                    <span className="u-muted block text-xs">{user.role === 'university' ? 'University representative' : user.role.charAt(0).toUpperCase() + user.role.slice(1)}</span>
                </span>
            </Link>
            <Link href={route('logout')} method="post" as="button" className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-slate-200/60 dark:hover:bg-slate-700/60">
                <LogOut className="u-muted h-[18px] w-[18px]" /> Sign out
            </Link>
        </div>
    );

    return (
        <div className="min-h-screen overflow-x-clip lg:pl-60">
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col gap-4 border-r p-3 lg:flex" style={{ borderColor: 'var(--line)', background: 'var(--page)' }}>
                <Brand />
                <nav className="flex-1 space-y-0.5 overflow-y-auto">{items.map(link)}</nav>
                {account}
            </aside>

            <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b px-4" style={{ borderColor: 'var(--line)', background: 'var(--page)' }}>
                <div className="lg:invisible"><Brand /></div>
                <div className="flex items-center gap-2">
                    <ThemeButton />
                    <NotificationBell />
                </div>
            </header>

            <main className="u-enter overflow-x-clip pb-24 lg:pb-8">
                {header && <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">{header}</div>}
                {children}
            </main>

            <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t pb-[env(safe-area-inset-bottom)] lg:hidden" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}>
                {items.slice(0, 4).map((item) => {
                    const [name, label, Icon] = item;
                    return (
                        <Link key={name} href={route(name)} className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${active(item) ? 'u-accent' : 'u-muted'}`}>
                            <Icon className="h-5 w-5" /> {label}
                        </Link>
                    );
                })}
                <button type="button" onClick={() => setMore(true)} className="u-muted flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium">
                    <Menu className="h-5 w-5" /> More
                </button>
            </nav>

            {more && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/40" onClick={() => setMore(false)} />
                    <div className="u-sheet absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl p-4" style={{ background: 'var(--surface)' }}>
                        <div className="mb-2 flex items-center justify-between">
                            <span className="font-bold">Menu</span>
                            <button type="button" aria-label="Close menu" onClick={() => setMore(false)}><X className="h-5 w-5" /></button>
                        </div>
                        <nav className="mb-3 grid grid-cols-2 gap-1">{items.map(link)}</nav>
                        {account}
                    </div>
                </div>
            )}

            {toast && (
                <div role="status" className="u-card u-rise fixed bottom-20 right-4 z-50 flex max-w-sm items-center gap-3 p-3 text-sm shadow-xl lg:bottom-4">
                    <span className={toast.type === 'error' ? 'text-rose-600 dark:text-rose-400' : ''}>{toast.message}</span>
                    {toast.undo && (
                        <button type="button" className="u-accent font-bold" onClick={() => router.post(route('admin.recycle-bin.restore'), { type: toast.undo.type, id: toast.undo.id }, { preserveScroll: true, onSuccess: onCloseToast })}>Undo</button>
                    )}
                    <button type="button" aria-label="Dismiss" onClick={onCloseToast}><X className="h-4 w-4" /></button>
                </div>
            )}
        </div>
    );
}
