import { tr } from '@/i18n/tr';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import NotificationBell from '@/Components/NotificationBell';
import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link, usePage, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { 
    BookOpen, 
    Building2, 
    Users, 
    BarChart3, 
    Calendar, 
    LayoutDashboard, 
    Menu, 
    X, 
    ChevronDown, 
    FolderKanban,
    FileEdit,
    Sparkles,
    Bot,
    Trash2,
    RotateCcw,
    CheckCircle2,
    UploadCloud
} from 'lucide-react';
import { useTranslation, LanguageSwitcher } from '@/Context/LanguageContext';
import { ThemeToggle } from '@/Context/ThemeContext';
import ChatBubble from '@/Components/ChatBubble';
import Shell from '@/Uob/Shell';

export default function AuthenticatedLayout({ header, children }) {
    const { auth, flash, recycleBinCount = 0, pendingCabinetCount = 0 } = usePage().props;
    const user = auth?.user;
    const [showingNavigationDropdown, setShowingNavigationDropdown] = useState(false);
    const [avatarError, setAvatarError] = useState(false);
    const [toast, setToast] = useState(null);
    const { t } = useTranslation();

    useEffect(() => {
        setAvatarError(false);
    }, [user?.avatar_url]);

    useEffect(() => {
        if (flash?.message || flash?.success || flash?.error || flash?.undo) {
            setToast({
                message: flash.message || flash.success || flash.error,
                type: flash.error ? 'error' : 'success',
                undo: flash.undo || null,
            });
            const timer = setTimeout(() => {
                setToast(null);
            }, 8000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    const isAdmin = user?.role === 'admin';
    const { portal } = usePage().props;

    // Links shared by the desktop and mobile menus: [route name, label].
    const messagesLink = ['chat.index', 'Messages'];
    const roleLinks = {
        admin: [messagesLink, ['teaching.index', 'Teaching'], ...(portal.academics ? [['results.index', 'Results']] : [])],
        teacher: [['teaching.index', 'My Subjects'], ['schedule.index', 'Schedule'], messagesLink],
        university: [...(portal.academics ? [['results.index', 'Marks & Results']] : []), messagesLink],
        student: [
            ['dashboard', t('myDashboard')], ['library.index', t('universalLibrary', 'Library')], ['schedule.index', t('lectureSchedule')],
            ['notes.index', t('studyNotes')], ...(portal.academics ? [['results.mine', 'My Results']] : []), messagesLink,
        ],
    }[user?.role] || [];
    const isFemale = user?.gender === 'female';

    const isAcademicsActive = route().current('admin.universities.*') || 
                              route().current('library.*') || 
                              route().current('schedule.*') || 
                              route().current('notes.*') ||
                              route().current('admin.pending-cabinet.*');

    const isToolsActive = route().current('admin.agent-actions.*') || 
                          route().current('admin.analytics') ||
                          route().current('admin.recycle-bin.*');

    if (portal.academics) {
        return <Shell header={header} toast={toast} onCloseToast={() => setToast(null)}>{children}</Shell>;
    }

    return (
        <div className="min-h-screen bg-[#f8fafc] dark:bg-[#07090e] text-slate-800 dark:text-slate-100 flex flex-col relative selection:bg-brand selection:text-white transition-colors duration-200">
            {/* Ambient Background Glows - Nimbuzz Coral/Orange Only */}
            <div className="fixed top-0 -start-32 w-96 h-96 bg-brand/15 dark:bg-brand/5 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse-glow" />
            <div className="fixed top-1/3 -end-32 w-96 h-96 bg-brand/10 dark:bg-brand/5 rounded-full blur-3xl pointer-events-none -z-10" />

            {/* Top Navigation */}
            <nav className="border-b border-white/80 dark:border-white/10 sticky top-0 z-40 backdrop-blur-2xl bg-white/80 dark:bg-night-800/80 shadow-xs transition-colors duration-200">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 justify-between items-center">
                        
                        {/* Logo & Desktop Nav Links */}
                        <div className="flex items-center gap-8">
                            <Link href="/" className="flex items-center gap-2.5 group">
                                <ApplicationLogo className="w-9 h-9 group-hover:scale-105 transition-all" />
                                <div>
                                    <span className="font-bold text-slate-900 dark:text-white tracking-tight text-base block leading-none">
                                        {portal.academics ? portal.name : t('appName')}
                                    </span>
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-brand font-mono mt-0.5 block flex items-center gap-1">
                                        {t('cabinetOS')}
                                        <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
                                    </span>
                                </div>
                            </Link>

                            <div className="hidden lg:flex items-center space-x-1 lg:space-x-1.5">
                                {isAdmin ? (
                                    <>
                                        <NavLink
                                            href={route('admin.dashboard')}
                                            active={route().current('admin.dashboard')}
                                            className="px-4.5 text-sm lg:text-base font-bold tracking-tight"
                                        >
                                            {t('commandCenter')}
                                        </NavLink>

                                        <NavLink
                                            href={route('admin.subjects.index')}
                                            active={route().current('admin.subjects.*')}
                                        >
                                            {t('courseCabinets')}
                                        </NavLink>

                                        <NavLink
                                            href={route('admin.pending-cabinet.index')}
                                            active={route().current('admin.pending-cabinet.*')}
                                        >
                                            <span className="flex items-center gap-1.5">
                                                <span>Pending Cabinet</span>
                                                {pendingCabinetCount > 0 && (
                                                    <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-brand text-white">
                                                        {pendingCabinetCount}
                                                    </span>
                                                )}
                                            </span>
                                        </NavLink>

                                        <NavLink
                                            href={route('admin.users')}
                                            active={route().current('admin.users')}
                                        >
                                            {t('students')}
                                        </NavLink>

                                        {/* Classroom Dropdown: messages, teaching and results */}
                                        <Dropdown>
                                            <Dropdown.Trigger>
                                                <button
                                                    type="button"
                                                    className={`h-9 shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl text-xs lg:text-sm font-semibold transition-all duration-150 active:scale-95 select-none whitespace-nowrap ${
                                                        roleLinks.some(([name]) => route().current(name))
                                                            ? 'bg-gradient-to-r from-brand to-brand-dark text-white shadow-sm shadow-brand/25 font-bold'
                                                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10'
                                                    }`}
                                                >
                                                    <span>Classroom</span>
                                                    <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                                                </button>
                                            </Dropdown.Trigger>
                                            <Dropdown.Content align="left" width="w-48" contentClasses="p-1.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-xl space-y-0.5">
                                                {roleLinks.map(([name, label]) => (
                                                    <Dropdown.Link key={name} href={route(name)} className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
                                                        {label}
                                                    </Dropdown.Link>
                                                ))}
                                            </Dropdown.Content>
                                        </Dropdown>

                                        {/* Academics Dropdown */}
                                        <Dropdown>
                                            <Dropdown.Trigger>
                                                <button
                                                    type="button"
                                                    className={`h-9 shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl text-xs lg:text-sm font-semibold transition-all duration-150 active:scale-95 select-none whitespace-nowrap ${
                                                        isAcademicsActive
                                                            ? 'bg-gradient-to-r from-brand to-brand-dark text-white shadow-sm shadow-brand/25 font-bold'
                                                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10'
                                                    }`}
                                                >
                                                    <span>{t('academics', 'Academics')}</span>
                                                    <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${isAcademicsActive ? 'text-white' : 'text-slate-400'}`} />
                                                </button>
                                            </Dropdown.Trigger>

                                            <Dropdown.Content align="left" width="w-60" contentClasses="p-1.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-xl space-y-0.5">
                                                <Dropdown.Link
                                                    href={route('admin.universities.index')}
                                                    className={`flex items-start gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                                                        route().current('admin.universities.*')
                                                            ? 'bg-brand/15 text-brand dark:text-brand-light font-bold'
                                                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                                                    }`}
                                                >
                                                    <Building2 className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                                                    <div>
                                                        <div className="font-bold text-slate-800 dark:text-slate-100">{t('universities')}</div>
                                                        <div className="text-[10px] text-slate-400 font-normal">Campuses & Semesters</div>
                                                    </div>
                                                </Dropdown.Link>

                                                <Dropdown.Link
                                                    href={route('library.index')}
                                                    className={`flex items-start gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                                                        route().current('library.*')
                                                            ? 'bg-brand/15 text-brand dark:text-brand-light font-bold'
                                                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                                                    }`}
                                                >
                                                    <BookOpen className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
                                                    <div>
                                                        <div className="font-bold text-slate-800 dark:text-slate-100">{t('universalLibrary', 'Library')}</div>
                                                        <div className="text-[10px] text-slate-400 font-normal">Shared Reference Repository</div>
                                                    </div>
                                                </Dropdown.Link>

                                                <Dropdown.Link
                                                    href={route('schedule.index')}
                                                    className={`flex items-start gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                                                        route().current('schedule.*')
                                                            ? 'bg-brand/15 text-brand dark:text-brand-light font-bold'
                                                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                                                    }`}
                                                >
                                                    <Calendar className="w-4 h-4 text-cyan-500 mt-0.5 shrink-0" />
                                                    <div>
                                                        <div className="font-bold text-slate-800 dark:text-slate-100">{t('schedule')}</div>
                                                        <div className="text-[10px] text-slate-400 font-normal">Lectures & Academic Calendar</div>
                                                    </div>
                                                </Dropdown.Link>

                                                <Dropdown.Link
                                                    href={route('notes.index')}
                                                    className={`flex items-start gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                                                        route().current('notes.*')
                                                            ? 'bg-brand/15 text-brand dark:text-brand-light font-bold'
                                                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                                                    }`}
                                                >
                                                    <FileEdit className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                                                    <div>
                                                        <div className="font-bold text-slate-800 dark:text-slate-100">{t('studyNotes')}</div>
                                                        <div className="text-[10px] text-slate-400 font-normal">Internal Notes & Drafts</div>
                                                    </div>
                                                </Dropdown.Link>
                                            </Dropdown.Content>
                                        </Dropdown>

                                        {/* Agent & Tools Dropdown */}
                                        <Dropdown>
                                            <Dropdown.Trigger>
                                                <button
                                                    type="button"
                                                    className={`h-9 shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl text-xs lg:text-sm font-semibold transition-all duration-150 active:scale-95 select-none whitespace-nowrap ${
                                                        isToolsActive
                                                            ? 'bg-gradient-to-r from-brand to-brand-dark text-white shadow-sm shadow-brand/25 font-bold'
                                                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10'
                                                    }`}
                                                >
                                                    <span>{t('agentTools', 'Agent & Tools')}</span>
                                                    <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${isToolsActive ? 'text-white' : 'text-slate-400'}`} />
                                                </button>
                                            </Dropdown.Trigger>

                                            <Dropdown.Content align="left" width="w-60" contentClasses="p-1.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-xl space-y-0.5">
                                                <Dropdown.Link
                                                    href={route('admin.agent-actions.index')}
                                                    className={`flex items-start gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                                                        route().current('admin.agent-actions.*')
                                                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold'
                                                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                                                    }`}
                                                >
                                                    <Bot className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                                                    <div>
                                                        <div className="font-bold text-slate-800 dark:text-slate-100">Agent Approval Hub</div>
                                                        <div className="text-[10px] text-slate-400 font-normal">OpenClaw OCR & Approvals</div>
                                                    </div>
                                                </Dropdown.Link>

                                                <Dropdown.Link
                                                    href={route('admin.analytics')}
                                                    className={`flex items-start gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                                                        route().current('admin.analytics')
                                                            ? 'bg-brand/15 text-brand dark:text-brand-light font-bold'
                                                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                                                    }`}
                                                >
                                                    <BarChart3 className="w-4 h-4 text-purple-500 mt-0.5 shrink-0" />
                                                    <div>
                                                        <div className="font-bold text-slate-800 dark:text-slate-100">{t('analytics')}</div>
                                                        <div className="text-[10px] text-slate-400 font-normal">Activity & Usage Metrics</div>
                                                    </div>
                                                </Dropdown.Link>

                                                <Dropdown.Link
                                                    href={route('admin.recycle-bin.index')}
                                                    className={`flex items-start gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                                                        route().current('admin.recycle-bin.*')
                                                            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 font-bold'
                                                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                                                    }`}
                                                >
                                                    <Trash2 className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
                                                    <div className="flex-1">
                                                        <div className="flex items-center justify-between">
                                                            <span className="font-bold text-slate-800 dark:text-slate-100">{t('recycleBin', 'Recycle Bin')}</span>
                                                            {recycleBinCount > 0 && (
                                                                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-rose-500 text-white">
                                                                    {recycleBinCount}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="text-[10px] text-slate-400 font-normal">Recover & Undo Trash</div>
                                                    </div>
                                                </Dropdown.Link>
                                            </Dropdown.Content>
                                        </Dropdown>
                                    </>
                                ) : (
                                    <>
                                        {roleLinks.map(([name, label]) => (
                                            <NavLink key={name} href={route(name)} active={route().current(name)}>{label}</NavLink>
                                        ))}
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Top Right Controls: Theme Toggle, Notifications, Flag Switcher & Compact User Card */}
                        <div className="flex items-center gap-2">
                            <ThemeToggle />

                            <NotificationBell />

                            <div className="hidden sm:block">
                                <LanguageSwitcher />
                            </div>

                            {/* User Account Trigger: Profile Picture + Dropdown Arrow */}
                            <div className="hidden sm:block">
                                <Dropdown>
                                    <Dropdown.Trigger>
                                        <button
                                            type="button"
                                            className="inline-flex items-center gap-1.5 p-1 pe-2 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-night-700 hover:bg-slate-50 dark:hover:bg-night-600 focus:outline-none transition-all shadow-xs group"
                                            title={user.name}
                                        >
                                            {user.avatar_url && !avatarError ? (
                                                <img
                                                    src={user.avatar_url}
                                                    alt={user.name}
                                                    onError={() => setAvatarError(true)}
                                                    className="w-8 h-8 rounded-xl object-cover shrink-0 shadow-xs"
                                                />
                                            ) : (
                                                <div className={`w-8 h-8 rounded-xl text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs ${
                                                    isFemale && !isAdmin
                                                        ? 'bg-gradient-to-tr from-rose-500 to-pink-500'
                                                        : 'bg-brand'
                                                }`}>
                                                    {user.name.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                            <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-colors shrink-0" />
                                        </button>
                                    </Dropdown.Trigger>

                                    <Dropdown.Content width="w-56" contentClasses="p-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-xl">
                                        <div className="px-3 py-2.5 mb-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-white/5">
                                            <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                                                {user.name}
                                            </div>
                                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                                {user.email}
                                            </div>
                                            <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-brand/10 text-brand">
                                                {isAdmin ? t('administrator') : user?.role === 'teacher' ? 'Teacher' : user?.role === 'university' ? 'University Representative' : isFemale ? 'Female Student' : t('student')}
                                            </div>
                                        </div>

                                        <Dropdown.Link href={route('profile.edit')}>
                                            {t('myProfileSettings')}
                                        </Dropdown.Link>
                                        <Dropdown.Link href={route('notes.index')}>
                                            {t('studyNotes')}
                                        </Dropdown.Link>
                                        <Dropdown.Link href={route('logout')} method="post" as="button">
                                            {t('logOut')}
                                        </Dropdown.Link>
                                    </Dropdown.Content>
                                </Dropdown>
                            </div>

                            {/* Mobile / Tablet Hamburger Button */}
                            <button
                                onClick={() => setShowingNavigationDropdown((previousState) => !previousState)}
                                className="inline-flex items-center justify-center rounded-xl p-2 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none lg:hidden"
                            >
                                {showingNavigationDropdown ? (
                                    <X className="w-6 h-6" />
                                ) : (
                                    <Menu className="w-6 h-6" />
                                )}
                            </button>
                        </div>

                    </div>
                </div>

                {/* Mobile Navigation Dropdown Menu with Line-Separated Touch Buttons */}
                {showingNavigationDropdown && (
                    <div className="lg:hidden border-t border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-night-800/95 backdrop-blur-xl px-4 pt-3 pb-6 space-y-3">
                        <div className="pb-1 flex items-center justify-between gap-2">
                            <LanguageSwitcher className="w-full justify-center" />
                        </div>

                        {/* Line-separated Navigation Menu Group */}
                        <div className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-slate-900/80 divide-y divide-slate-150/70 dark:divide-white/5 overflow-hidden shadow-xs">
                            {isAdmin ? (
                                <>
                                    <ResponsiveNavLink 
                                        href={route('admin.dashboard')} 
                                        active={route().current('admin.dashboard')}
                                        className="py-3 px-4 flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-3">
                                            <LayoutDashboard className="w-4 h-4 shrink-0 text-brand" />
                                            <span>{t('commandCenter')}</span>
                                        </div>
                                        <ChevronDown className="w-3.5 h-3.5 -rotate-90 text-slate-400" />
                                    </ResponsiveNavLink>

                                    <ResponsiveNavLink 
                                        href={route('admin.universities.index')} 
                                        active={route().current('admin.universities.*')}
                                        className="py-3 px-4 flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-3">
                                            <Building2 className="w-4 h-4 shrink-0 text-slate-500" />
                                            <span>{t('universities')}</span>
                                        </div>
                                        <ChevronDown className="w-3.5 h-3.5 -rotate-90 text-slate-400" />
                                    </ResponsiveNavLink>

                                    <ResponsiveNavLink 
                                        href={route('admin.subjects.index')} 
                                        active={route().current('admin.subjects.*')}
                                        className="py-3 px-4 flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-3">
                                            <FolderKanban className="w-4 h-4 shrink-0 text-brand" />
                                            <span>{t('courseCabinets')}</span>
                                        </div>
                                        <ChevronDown className="w-3.5 h-3.5 -rotate-90 text-slate-400" />
                                    </ResponsiveNavLink>

                                    <ResponsiveNavLink 
                                        href={route('admin.pending-cabinet.index')} 
                                        active={route().current('admin.pending-cabinet.*')}
                                        className="py-3 px-4 flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-3">
                                            <UploadCloud className="w-4 h-4 shrink-0 text-amber-500" />
                                            <span>Pending Cabinet</span>
                                        </div>
                                        {pendingCabinetCount > 0 ? (
                                            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-brand text-white">
                                                {pendingCabinetCount}
                                            </span>
                                        ) : (
                                            <ChevronDown className="w-3.5 h-3.5 -rotate-90 text-slate-400" />
                                        )}
                                    </ResponsiveNavLink>

                                    <ResponsiveNavLink 
                                        href={route('library.index')} 
                                        active={route().current('library.*')}
                                        className="py-3 px-4 flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-3">
                                            <BookOpen className="w-4 h-4 shrink-0 text-amber-500" />
                                            <span>{t('universalLibrary', 'Library')}</span>
                                        </div>
                                        <ChevronDown className="w-3.5 h-3.5 -rotate-90 text-slate-400" />
                                    </ResponsiveNavLink>

                                    <ResponsiveNavLink 
                                        href={route('admin.users')} 
                                        active={route().current('admin.users')}
                                        className="py-3 px-4 flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-3">
                                            <Users className="w-4 h-4 shrink-0 text-emerald-500" />
                                            <span>{t('students')}</span>
                                        </div>
                                        <ChevronDown className="w-3.5 h-3.5 -rotate-90 text-slate-400" />
                                    </ResponsiveNavLink>

                                    <ResponsiveNavLink 
                                        href={route('admin.analytics')} 
                                        active={route().current('admin.analytics')}
                                        className="py-3 px-4 flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-3">
                                            <BarChart3 className="w-4 h-4 shrink-0 text-purple-500" />
                                            <span>{t('analytics')}</span>
                                        </div>
                                        <ChevronDown className="w-3.5 h-3.5 -rotate-90 text-slate-400" />
                                    </ResponsiveNavLink>

                                    <ResponsiveNavLink 
                                        href={route('schedule.index')} 
                                        active={route().current('schedule.*')}
                                        className="py-3 px-4 flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-3">
                                            <Calendar className="w-4 h-4 shrink-0 text-cyan-500" />
                                            <span>{t('schedule')}</span>
                                        </div>
                                        <ChevronDown className="w-3.5 h-3.5 -rotate-90 text-slate-400" />
                                    </ResponsiveNavLink>

                                    <ResponsiveNavLink 
                                        href={route('notes.index')} 
                                        active={route().current('notes.*')}
                                        className="py-3 px-4 flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-3">
                                            <FileEdit className="w-4 h-4 shrink-0 text-rose-500" />
                                            <span>{t('studyNotes')}</span>
                                        </div>
                                        <ChevronDown className="w-3.5 h-3.5 -rotate-90 text-slate-400" />
                                    </ResponsiveNavLink>

                                    <ResponsiveNavLink 
                                        href={route('admin.agent-actions.index')} 
                                        active={route().current('admin.agent-actions.*')} 
                                        className="py-3 px-4 flex items-center justify-between text-amber-600 dark:text-amber-400 font-bold"
                                    >
                                        <div className="flex items-center gap-3">
                                            <Bot className="w-4 h-4 shrink-0 text-amber-500" />
                                            <span>Agent Approval Hub</span>
                                        </div>
                                        <ChevronDown className="w-3.5 h-3.5 -rotate-90 text-slate-400" />
                                    </ResponsiveNavLink>

                                    <ResponsiveNavLink 
                                        href={route('admin.recycle-bin.index')} 
                                        active={route().current('admin.recycle-bin.*')} 
                                        className="py-3 px-4 flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-3">
                                            <Trash2 className="w-4 h-4 shrink-0 text-rose-500" />
                                            <span>{t('recycleBin', 'Recycle Bin')}</span>
                                        </div>
                                        {recycleBinCount > 0 ? (
                                            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-500 text-white">
                                                {recycleBinCount}
                                            </span>
                                        ) : (
                                            <ChevronDown className="w-3.5 h-3.5 -rotate-90 text-slate-400" />
                                        )}
                                    </ResponsiveNavLink>

                                    {roleLinks.map(([name, label]) => (
                                        <ResponsiveNavLink key={name} href={route(name)} active={route().current(name)} className="py-2.5">{label}</ResponsiveNavLink>
                                    ))}
                                </>
                            ) : (
                                <>
                                    {roleLinks.map(([name, label]) => (
                                        <ResponsiveNavLink key={name} href={route(name)} active={route().current(name)} className="py-2.5">{label}</ResponsiveNavLink>
                                    ))}
                                </>
                            )}
                        </div>

                        {/* User Account & Actions Box */}
                        <div className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-slate-900/80 p-3 divide-y divide-slate-100 dark:divide-white/5 space-y-2">
                            <div className="flex items-center gap-3 px-1 py-1">
                                {user.avatar_url && !avatarError ? (
                                    <img
                                        src={user.avatar_url}
                                        alt={user.name}
                                        onError={() => setAvatarError(true)}
                                        className="w-10 h-10 rounded-xl object-cover shrink-0 shadow-xs"
                                    />
                                ) : (
                                    <div className={`w-10 h-10 rounded-xl text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs ${
                                        isFemale && !isAdmin
                                            ? 'bg-gradient-to-tr from-rose-500 to-pink-500'
                                            : 'bg-brand'
                                    }`}>
                                        {user.name.charAt(0).toUpperCase()}
                                    </div>
                                )}
                                <div className="flex-1 min-w-0">
                                    <div className="font-semibold text-slate-800 dark:text-slate-100 text-sm truncate flex items-center justify-between">
                                        <span className="truncate">{user.name}</span>
                                        {isFemale && !isAdmin && (
                                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300 font-semibold border border-rose-200 shrink-0">
                                                Rose
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</div>
                                </div>
                            </div>

                            <div className="pt-2 space-y-1">
                                <ResponsiveNavLink href={route('profile.edit')} className="py-2.5">
                                    {t('profileSettings')}
                                </ResponsiveNavLink>
                                <ResponsiveNavLink href={route('logout')} method="post" as="button" className="py-2.5 text-rose-600 dark:text-rose-400">
                                    {t('logOut')}
                                </ResponsiveNavLink>
                            </div>
                        </div>
                    </div>
                )}
            </nav>

            {/* Header section (if provided) */}
            {header && (
                <header className="bg-white/90 dark:bg-night-800/90 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/10 transition-colors">
                    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                        {header}
                    </div>
                </header>
            )}

            {/* Main Content Area */}
            <main className="flex-1 overflow-x-hidden">
                {children}
            </main>

            {/* Dashboard Footer */}
            <footer className="border-t border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md py-5 text-xs text-slate-500 dark:text-slate-400 mt-auto">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-start">
                    {portal.academics ? (
                        <p>Developed by Mohamad Sulieman for the University of Bahri Bioinformatics Diploma, Batch 7.</p>
                    ) : (<>
                    <p>
                        &copy; {new Date().getFullYear()} <strong className="text-slate-800 dark:text-slate-200">Mohammad Sulieman</strong>. All rights reserved.
                    </p>
                    <div>
                        <a 
                            href="https://medblog.seeha.tech" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="font-bold text-brand dark:text-brand-light hover:underline"
                        >
                            Dr. Mohammad Sulieman CV &amp; Medical Blog
                        </a>
                    </div>
                    </>)}
                </div>
            </footer>

            {/* Academic Floating Messenger Bubble */}
            <ChatBubble />

            {/* Floating Toast Notification with Undo Capability */}
            {toast && (
                <div className="fixed bottom-6 end-6 z-50 max-w-md w-full px-4 animate-in fade-in slide-in-from-bottom-5 duration-300">
                    <div className={`p-4 rounded-2xl shadow-2xl border backdrop-blur-xl flex items-center justify-between gap-3 ${
                        toast.type === 'error'
                            ? 'bg-rose-950/90 border-rose-500/40 text-rose-200'
                            : 'bg-slate-900/95 dark:bg-ink/95 border-slate-700/60 dark:border-white/15 text-white'
                    }`}>
                        <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                                toast.type === 'error' ? 'bg-rose-500/20 text-rose-400' : 'bg-brand/20 text-brand'
                            }`}>
                                {toast.undo ? <Trash2 className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                            </div>
                            <div className="text-xs">
                                <p className="font-semibold leading-snug">{tr(toast.message)}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                            {toast.undo && (
                                <button
                                    onClick={() => {
                                        router.post(route('admin.recycle-bin.restore'), {
                                            type: toast.undo.type,
                                            id: toast.undo.id,
                                        }, {
                                            preserveScroll: true,
                                            onSuccess: () => setToast(null),
                                        });
                                    }}
                                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-brand to-brand-two text-white text-xs font-bold hover:brightness-110 shadow-sm flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95"
                                >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    <span>{t('undo', 'Undo')}</span>
                                </button>
                            )}
                            <button
                                onClick={() => setToast(null)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
