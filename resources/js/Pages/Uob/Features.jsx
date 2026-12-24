import { tr } from '@/i18n/tr';
import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight, Award, Bell, BookOpen, CalendarCheck, CalendarDays, Check, ClipboardCheck, Code2, Download, FileUp, Languages,
    Link2, Megaphone, MessageCircle, NotebookPen, ShieldCheck, Share2, Smartphone, SunMoon, UploadCloud, CircleHelp,
} from 'lucide-react';
import { Brand, InstallButton, LanguageSwitch, ThemeButton } from '@/Uob/ui';

const GROUPS = [
    [tr('For teachers'), [
        [FileUp, tr('Course files'), tr('Upload slides, books and exam material for your course.')],
        [Link2, tr('Lesson links'), tr('Share online class and recording links in one place.')],
        [Megaphone, tr('Announcements'), tr('Post notices to the students of your course.')],
        [ClipboardCheck, tr('Assignments and grading'), tr('Set deadlines and late penalties, then review and grade submissions.')],
        [Code2, tr('Programming work'), tr('Receive code written by students for programming courses.')],
        [Award, tr('Marks'), tr('Enter marks for your course. The university representative releases the results.')],
        [CalendarCheck, tr('Attendance'), tr('Record each class and download the attendance sheet.')],
    ]],
    [tr('For students'), [
        [BookOpen, tr('Lessons'), tr('Lecture files and lesson links, arranged by subject.')],
        [UploadCloud, tr('Assignments'), tr('Hand in up to 10 images or documents at once.')],
        [Award, tr('Results'), tr('See results once they are released.')],
        [NotebookPen, tr('Notes and library'), tr('Keep personal notes and open the shared library.')],
    ]],
    [tr('For everyone'), [
        [CalendarDays, tr('Timetable'), tr('Weekly classes in Sudan time and in your own local time, with the academic calendar.')],
        [MessageCircle, tr('Messages'), tr('Class rooms and private chat with attachments.')],
        [Bell, tr('Notifications'), tr('Important updates are collected under the bell.')],
        [Languages, tr('Arabic and English'), tr('Switch at any time. The app remembers your choice.')],
        [SunMoon, tr('Light and dark'), tr('Comfortable to read by day and by night.')],
        [Smartphone, tr('Phone and computer'), tr('Works in the browser and can be installed like an app.')],
        [CircleHelp, tr('Namariq, the helper'), tr('A small assistant that explains things when you need it.')],
        [ShieldCheck, tr('Private and protected'), tr('Each role sees only what it needs. Student accounts are tied to one device.')],
    ]],
];

const STEPS = [
    tr('Open the sign-in page and enter the username and password you were given.'),
    tr('Change your password from Profile.'),
    tr('Teachers open My subjects to add files, assignments and attendance.'),
];

export default function Features() {
    const [copied, setCopied] = useState(false);

    const share = async () => {
        const url = window.location.href;
        if (navigator.share) {
            await navigator.share({ title: document.title, url }).catch(() => {});
        } else {
            await navigator.clipboard?.writeText(url);
            setCopied(true);
        }
    };

    return (
        <div className="min-h-screen">
            <Head title={tr('Features')} />
            <header className="sticky top-0 z-30 border-b" style={{ borderColor: 'var(--line)', background: 'var(--page)' }}>
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4">
                    <Brand />
                    <div className="flex items-center gap-2">
                        <LanguageSwitch />
                        <ThemeButton />
                        <Link href={route('login')} className="u-btn u-btn-primary !min-h-[40px]">{tr('Sign in')}</Link>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4">
                <section className="flex flex-col items-start gap-6 py-10 sm:flex-row sm:items-center sm:py-14">
                    <img src="/brand/uob-mark.svg" alt="" className="h-24 w-24 sm:h-36 sm:w-36" />
                    <div>
                        <p className="u-accent font-semibold">{tr('University of Bahri · Bioinformatics Diploma · Batch 7')}</p>
                        <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-5xl">{tr('Teaching and learning in one place')}</h1>
                        <p className="u-muted mt-3 max-w-xl text-lg">{tr('Everything our teachers and students can do in the app.')}</p>
                        <div className="mt-6 flex flex-wrap gap-3">
                            <Link href={route('login')} className="u-btn u-btn-primary">{tr('Sign in')} <ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link>
                            <button type="button" onClick={share} className="u-btn u-btn-plain">
                                {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />} {copied ? tr('Link copied') : tr('Share this page')}
                            </button>
                            <InstallButton />
                        </div>
                    </div>
                </section>

                {GROUPS.map(([group, items]) => (
                    <section key={group} className="pb-10">
                        <h2 className="text-2xl font-bold">{group}</h2>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {items.map(([Icon, title, text]) => (
                                <div key={title} className="u-card p-5">
                                    <Icon className="u-accent h-6 w-6" />
                                    <h3 className="mt-3 font-bold">{title}</h3>
                                    <p className="u-muted mt-1 text-sm">{text}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                ))}

                <section className="u-card mb-10 p-6">
                    <h2 className="flex items-center gap-2 text-2xl font-bold"><Download className="u-accent h-6 w-6" /> {tr('How to start')}</h2>
                    <ol className="mt-4 space-y-3">
                        {STEPS.map((step, i) => (
                            <li key={step} className="flex gap-3">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-bold text-white">{i + 1}</span>
                                <span>{step}</span>
                            </li>
                        ))}
                    </ol>
                </section>
            </main>

            <footer className="u-muted px-4 py-8 text-center text-sm">{tr('University of Bahri · Bioinformatics Diploma · Batch 7 — developed by Mohamad Sulieman')}</footer>
        </div>
    );
}
