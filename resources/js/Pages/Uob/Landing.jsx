import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Award, ClipboardCheck, Code2, MessageCircle, ShieldCheck, UploadCloud, CalendarCheck, BookOpen } from 'lucide-react';
import DnaField from '@/Uob/DnaField';
import SequenceLab from '@/Uob/SequenceLab';
import { Brand, InstallButton, ThemeButton } from '@/Uob/ui';

const FEATURES = [
    [BookOpen, 'Lessons', 'Lecture files and lesson links, arranged by subject.'],
    [UploadCloud, 'Assignments', 'Hand in several images or documents at once.'],
    [Code2, 'Programming work', 'Submit code for programming courses.'],
    [CalendarCheck, 'Attendance', 'Teachers take it, everyone can follow it.'],
    [Award, 'Results', 'Released by the university representative.'],
    [MessageCircle, 'Messages', 'Class rooms and private chat with attachments.'],
];

const SKILLS = [
    ['Back end', ['PHP', 'Laravel', 'SQL', 'REST APIs']],
    ['Front end', ['JavaScript', 'React', 'Inertia', 'Tailwind CSS']],
    ['Graphics', ['HTML Canvas', 'Particle physics', 'Motion design']],
    ['Operations', ['Linux', 'Nginx', 'SSL', 'Git']],
    ['Quality and security', ['Role-based access', 'Single-device login', 'Automated tests']],
];

export default function Landing() {
    return (
        <div className="min-h-screen">
            <Head title="Welcome" />

            <header className="sticky top-0 z-30 border-b" style={{ borderColor: 'var(--line)', background: 'var(--page)' }}>
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
                    <Brand />
                    <div className="flex items-center gap-2">
                        <ThemeButton />
                        <Link href={route('login')} className="u-btn u-btn-primary !min-h-[40px]">Sign in</Link>
                    </div>
                </div>
            </header>

            <section className="relative flex min-h-[calc(100svh-4rem)] items-start overflow-hidden lg:items-center">
                <DnaField />
                <div className="relative mx-auto w-full max-w-6xl px-4 pb-64 pt-12 lg:py-16">
                    <div className="max-w-xl">
                        <p className="u-rise u-accent mb-3 font-semibold">Bioinformatics Diploma · Batch 7</p>
                        <h1 className="u-rise text-4xl font-bold leading-tight sm:text-6xl" style={{ animationDelay: '60ms' }}>
                            Biology meets code.
                        </h1>
                        <p className="u-rise u-muted mt-4 text-lg" style={{ animationDelay: '120ms' }}>
                            Our class space for lessons, assignments, attendance and results at the University of Bahri.
                        </p>
                        <div className="u-rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: '180ms' }}>
                            <Link href={route('login')} className="u-btn u-btn-primary">Sign in <ArrowRight className="h-4 w-4" /></Link>
                            <Link href={route('register')} className="u-btn u-btn-plain">Register</Link>
                            <InstallButton />
                        </div>
                        <p className="u-muted mt-6 text-sm">Move your pointer or tap to play with the DNA.</p>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-6xl px-4 py-16">
                <h2 className="text-2xl font-bold sm:text-3xl">Everything for the class</h2>
                <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {FEATURES.map(([Icon, title, text]) => (
                        <div key={title} className="u-card p-5 transition-transform duration-500 hover:-translate-y-1">
                            <Icon className="u-accent h-6 w-6" />
                            <h3 className="mt-3 font-bold">{title}</h3>
                            <p className="u-muted mt-1 text-sm">{text}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="border-y py-16" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}>
                <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-2">
                    <div>
                        <p className="u-accent font-semibold">The developer</p>
                        <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Built by Mohamad Sulieman</h2>
                        <p className="u-muted mt-3">
                            This app is developed by Mohamad Sulieman, a student of the University of Bahri Bioinformatics Diploma, especially for Batch 7.
                        </p>
                        <dl className="mt-6 space-y-4">
                            {SKILLS.map(([group, skills]) => (
                                <div key={group}>
                                    <dt className="u-label">{group}</dt>
                                    <dd className="flex flex-wrap gap-2">
                                        {skills.map((skill) => <span key={skill} className="rounded-md border px-2.5 py-1 text-sm" style={{ borderColor: 'var(--line)' }}>{skill}</span>)}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                        <a href="https://medblog.seeha.tech" target="_blank" rel="noopener noreferrer" className="u-btn u-btn-plain mt-6">CV and blog <ArrowRight className="h-4 w-4" /></a>
                    </div>
                    <div>
                        <p className="u-accent flex items-center gap-2 font-semibold"><ClipboardCheck className="h-4 w-4" /> Live demo</p>
                        <h2 className="mb-4 mt-1 text-2xl font-bold sm:text-3xl">Sequence lab</h2>
                        <SequenceLab />
                        <p className="u-muted mt-3 flex items-center gap-2 text-sm"><ShieldCheck className="h-4 w-4" /> Runs in your browser; nothing is sent to the server.</p>
                    </div>
                </div>
            </section>

            <footer className="u-muted px-4 py-8 text-center text-sm">
                University of Bahri · Bioinformatics Diploma · Batch 7 — developed by Mohamad Sulieman
            </footer>
        </div>
    );
}
