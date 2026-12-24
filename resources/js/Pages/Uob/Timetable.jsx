import Panel, { Errors, button, card, ghost, input } from '@/Components/Panel';
import { dateLocale, isArabic, tr } from '@/i18n/tr';
import { Link, router, usePage } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const KINDS = { theory: 'Theory', practical: 'Practical' };
const DAY_MS = 86400000;

/** The moment a wall clock time in the university's zone really happens. */
const zoned = (date, time, zone) => {
    const guess = new Date(`${date}T${time}:00Z`);
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
        timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    }).formatToParts(guess).map((p) => [p.type, p.value]));
    const wall = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);

    return new Date(guess.getTime() - (wall - guess.getTime()));
};

const clock = (instant, zone) => instant.toLocaleTimeString(dateLocale(), { hour: 'numeric', minute: '2-digit', hour12: true, ...(zone && { timeZone: zone }) });
const day = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString(dateLocale(), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const today = (zone) => new Date().toLocaleDateString('en-CA', { timeZone: zone });

const nextClass = (classes, term, zone) => {
    const now = Date.now();
    let from = Date.parse(`${today(zone)}T12:00:00Z`);
    if (term.starts_on) from = Math.max(from, Date.parse(`${term.starts_on}T12:00:00Z`));

    for (let i = 0; i < 15; i++) {
        const at = new Date(from + i * DAY_MS);
        const date = at.toISOString().slice(0, 10);
        if (term.ends_on && date > term.ends_on) return null;
        const found = classes.find((c) => c.weekday === at.getUTCDay() && zoned(date, c.ends_at, zone).getTime() > now);
        if (found) return { ...found, date };
    }

    return null;
};

const emptyClass = { subject_id: '', teacher_id: '', weekday: 0, starts_at: '18:00', ends_at: '20:00', kind: 'theory', location: 'Online' };
const emptyEvent = { title: '', title_ar: '', starts_on: '', ends_on: '' };

export default function Timetable({ classes, events, term, timezone, subjects, teachers }) {
    const { auth, errors } = usePage().props;
    const admin = auth.user.role === 'admin';
    const [classForm, setClassForm] = useState(emptyClass);
    const [eventForm, setEventForm] = useState(emptyEvent);
    const next = nextClass(classes, term, timezone);
    const now = today(timezone);

    const subjectPage = (c) => {
        const { role, id } = auth.user;
        if (role === 'student') return route('subjects.show', c.subject_id);

        return admin || (role === 'teacher' && c.teacher_id === id) ? route('admin.subjects.show', c.subject_id) : null;
    };

    // Show the viewer's own clock only when it differs from the university's.
    const times = (c, date) => {
        const start = zoned(date, c.starts_at, timezone);
        const end = zoned(date, c.ends_at, timezone);
        const local = clock(start) !== clock(start, timezone);

        return (
            <>
                <span className="block text-sm font-bold">{clock(start, timezone)} – {clock(end, timezone)}</span>
                {local && <span className="block text-xs text-slate-500">{tr('Your time: {0}', `${clock(start)} – ${clock(end)}`)}</span>}
            </>
        );
    };
    const anyDate = next?.date || term.starts_on || now;

    const save = (e, form, name, key, reset) => {
        e.preventDefault();
        const data = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v === '' ? null : v]));
        const options = { preserveScroll: true, onSuccess: reset };
        if (form.id) router.put(route(`timetable.${name}.update`, { [key]: form.id }), data, options);
        else router.post(route(`timetable.${name}.store`), data, options);
    };
    const remove = (name, key, id) => confirm(tr('Remove this entry?')) && router.delete(route(`timetable.${name}.destroy`, { [key]: id }), { preserveScroll: true });
    const bind = (form, set, key) => ({ value: form[key] ?? '', onChange: (e) => set({ ...form, [key]: e.target.value }) });
    const tools = (onEdit, onRemove) => admin && (
        <span className="flex shrink-0 gap-1">
            <button type="button" className={ghost} aria-label={tr('Edit')} onClick={onEdit}><Pencil className="h-4 w-4" /></button>
            <button type="button" className={ghost} aria-label={tr('Delete')} onClick={onRemove}><Trash2 className="h-4 w-4" /></button>
        </span>
    );

    return (
        <Panel title={tr('Timetable')} subtitle={tr('Classes are online. Times are Sudan time.')}
            actions={<Link className={ghost} href={route('schedule.index')}>{tr('Calendar and reminders')}</Link>}>
            <Errors errors={errors} />

            {next && (
                <div className={`${card} border-teal-600 p-4`}>
                    <p className="text-xs font-bold uppercase text-teal-700 dark:text-teal-400">{next.date === now ? tr('Today') : tr('Next class')}</p>
                    <p className="mt-1 text-lg font-black"><bdi>{next.subject?.title}</bdi> · {tr(KINDS[next.kind])}</p>
                    <p className="mb-1 text-sm text-slate-500">{tr(DAYS[next.weekday])}، {day(next.date)}{next.teacher && ` · ${next.teacher.name}`}</p>
                    {times(next, next.date)}
                </div>
            )}

            <section className={`${card} divide-y divide-slate-200 dark:divide-white/10`}>
                {!classes.length && <p className="p-4 text-sm text-slate-500">{tr('No classes have been added yet.')}</p>}
                {DAYS.map((name, weekday) => {
                    const list = classes.filter((c) => c.weekday === weekday);

                    return list.length > 0 && (
                        <div key={name} className="gap-4 p-4 sm:flex">
                            <h2 className="mb-2 w-28 shrink-0 font-black sm:mb-0">{tr(name)}</h2>
                            <div className="grid flex-1 gap-3 md:grid-cols-2">
                                {list.map((c) => (
                                    <div key={c.id} className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 p-3 dark:border-white/10">
                                        <div className="min-w-0">
                                            <span className="text-xs font-bold uppercase text-teal-700 dark:text-teal-400">{tr(KINDS[c.kind])}</span>
                                            {subjectPage(c) ? <Link href={subjectPage(c)} className="block font-bold hover:underline">{c.subject?.title}</Link>
                                                : <span className="block font-bold">{c.subject?.title}</span>}
                                            {c.teacher && <span className="mb-1 block text-sm text-slate-500">{c.teacher.name}</span>}
                                            {times(c, anyDate)}
                                        </div>
                                        {tools(() => setClassForm({ ...c }), () => remove('classes', 'classTime', c.id))}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </section>

            <section className={`${card} p-4`}>
                <h2 className="mb-2 font-black">{tr('Academic calendar')}</h2>
                {!events.length && <p className="text-sm text-slate-500">{tr('No dates have been added yet.')}</p>}
                <ul className="divide-y divide-slate-200 dark:divide-white/10">
                    {events.map((e) => (
                        <li key={e.id} className={`flex items-center justify-between gap-3 py-3 ${(e.ends_on || e.starts_on) < now ? 'opacity-60' : ''}`}>
                            <div>
                                <span className="block font-bold">{(isArabic && e.title_ar) || e.title}</span>
                                <span className="block text-sm text-slate-500">
                                    {day(e.starts_on)}{e.ends_on && e.ends_on !== e.starts_on && ` – ${day(e.ends_on)}`}
                                </span>
                            </div>
                            {tools(() => setEventForm({ ...e }), () => remove('events', 'event', e.id))}
                        </li>
                    ))}
                </ul>
            </section>

            {admin && (
                <>
                    <form onSubmit={(e) => save(e, classForm, 'classes', 'classTime', () => setClassForm(emptyClass))} className={`${card} grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4`}>
                        <h2 className="font-black sm:col-span-2 lg:col-span-4">{classForm.id ? tr('Edit class') : tr('Add class')}</h2>
                        <select required aria-label={tr('Subject')} className={input} {...bind(classForm, setClassForm, 'subject_id')}>
                            <option value="">{tr('Choose a subject')}</option>
                            {subjects.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
                        </select>
                        <select aria-label={tr('Teacher')} className={input} {...bind(classForm, setClassForm, 'teacher_id')}>
                            <option value="">{tr('No teacher')}</option>
                            {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                        <select aria-label={tr('Day')} className={input} {...bind(classForm, setClassForm, 'weekday')}>
                            {DAYS.map((name, i) => <option key={name} value={i}>{tr(name)}</option>)}
                        </select>
                        <select aria-label={tr('Type')} className={input} {...bind(classForm, setClassForm, 'kind')}>
                            {Object.entries(KINDS).map(([value, label]) => <option key={value} value={value}>{tr(label)}</option>)}
                        </select>
                        <label className="text-sm">{tr('Starts')}<input type="time" required className={`${input} w-full`} {...bind(classForm, setClassForm, 'starts_at')} /></label>
                        <label className="text-sm">{tr('Ends')}<input type="time" required className={`${input} w-full`} {...bind(classForm, setClassForm, 'ends_at')} /></label>
                        <label className="text-sm">{tr('Location')}<input className={`${input} w-full`} {...bind(classForm, setClassForm, 'location')} /></label>
                        <div className="flex items-end gap-2">
                            <button className={button}>{tr('Save')}</button>
                            {classForm.id && <button type="button" className={ghost} onClick={() => setClassForm(emptyClass)}>{tr('Cancel')}</button>}
                        </div>
                    </form>

                    <form onSubmit={(e) => save(e, eventForm, 'events', 'event', () => setEventForm(emptyEvent))} className={`${card} grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4`}>
                        <h2 className="font-black sm:col-span-2 lg:col-span-4">{eventForm.id ? tr('Edit date') : tr('Add date')}</h2>
                        <label className="text-sm">{tr('Title (English)')}<input required className={`${input} w-full`} {...bind(eventForm, setEventForm, 'title')} /></label>
                        <label className="text-sm">{tr('Title (Arabic)')}<input dir="rtl" className={`${input} w-full`} {...bind(eventForm, setEventForm, 'title_ar')} /></label>
                        <label className="text-sm">{tr('From')}<input type="date" required className={`${input} w-full`} {...bind(eventForm, setEventForm, 'starts_on')} /></label>
                        <label className="text-sm">{tr('To (optional)')}<input type="date" className={`${input} w-full`} {...bind(eventForm, setEventForm, 'ends_on')} /></label>
                        <div className="flex gap-2">
                            <button className={button}>{tr('Save')}</button>
                            {eventForm.id && <button type="button" className={ghost} onClick={() => setEventForm(emptyEvent)}>{tr('Cancel')}</button>}
                        </div>
                    </form>
                </>
            )}
        </Panel>
    );
}
