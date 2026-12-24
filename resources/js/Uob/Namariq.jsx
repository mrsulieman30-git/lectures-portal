import { router, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { tr } from '@/i18n/tr';

/**
 * نمارق, the helper. She appears by herself only twice: to welcome someone on their first
 * sign in, and when they seem stuck. Closing one of those within two seconds sends her away
 * for good; the header button still calls her back.
 */

const DISMISS_MS = 2000;
const COOLDOWN_MS = 5 * 60 * 1000;
export const ASK_EVENT = 'namariq:ask';

const store = (area, key, value) => {
    try {
        if (value === undefined) return window[area].getItem(key);
        window[area].setItem(key, value);
    } catch { /* storage blocked: the account copy still works */ }
    return null;
};

const WELCOME = {
    student: () => [
        tr('Home shows your subjects. Open a subject to find its lectures, links and assignments.'),
        tr('To hand in work, open the assignment, add your files or write your code, then press submit.'),
        tr('Your marks appear under Results once the university representative releases them.'),
    ],
    teacher: () => [
        tr('My subjects lists what you teach. Open one to add lectures, links and assignments.'),
        tr('Inside a subject you can take attendance and enter marks.'),
        tr('Messages holds the class rooms and your private chats.'),
    ],
    admin: () => [
        tr('Subjects is where you add courses and assign their teachers.'),
        tr('People is where you approve accounts and choose their roles.'),
        tr('More pages are in the menu, including attendance, results and the recycle bin.'),
    ],
    university: () => [
        tr('Results lists every subject. Open one to check its marks.'),
        tr('When the marks are complete, release them so students can see them.'),
        tr('Messages lets you write to teachers and students.'),
    ],
    guest: () => [
        tr('Already registered? Sign in here with your email and password.'),
        tr('New here? Press register first. Signing in only works after your account exists.'),
        tr('Changed your phone or computer? Use the device change request on the sign in page.'),
    ],
};

// Help for the page being looked at, first match wins.
const PAGE_TIPS = [
    [/^\/login/, () => tr('If signing in fails, check your email and password. If you never registered, press register first.')],
    [/^\/register/, () => tr('Fill in every field, and type the same password twice. Fix the lines marked in red, then try again.')],
    [/^\/(teaching\/)?subjects\/\d+/, () => tr('To hand in or add work, find the assignment on this page. You can choose several images or documents at once.')],
    [/^\/(my-)?results/, () => tr('Only released marks are shown to students. If something is missing, message your teacher.')],
    [/attendance/, () => tr('Pick the date, mark each student, then save.')],
    [/^\/timetable/, () => tr('Your weekly classes and the term dates are here. Times are in Sudan time, with your own time beside them.')],
    [/^\/messages/, () => tr('Choose a room or a person, write your message, attach a file if needed, then send.')],
    [/^\/profile/, () => tr('Change your details here, then press save.')],
];

const tipFor = (path) => (PAGE_TIPS.find(([pattern]) => pattern.test(path))?.[1] ?? (() => tr('Check the lines marked in red, then try again. The menu takes you to any other page.')))();

export default function Namariq() {
    const { auth } = usePage().props;
    const user = auth?.user;
    const [card, setCard] = useState(null); // { steps, step, auto }
    const shownAt = useRef(0);

    const isOff = () => store('localStorage', 'namariq_off') === '1' || Boolean(user?.assistant?.off);
    const remember = (data) => user && window.axios.post(route('assistant.update'), data).catch(() => {});

    const open = useCallback((steps, auto) => {
        shownAt.current = Date.now();
        setCard({ steps, step: 0, auto });
    }, []);

    // First sign in.
    useEffect(() => {
        if (!user || user.assistant?.welcomed || isOff() || store('localStorage', `namariq_welcomed_${user.id}`)) return undefined;
        const timer = setTimeout(() => {
            store('localStorage', `namariq_welcomed_${user.id}`, '1');
            remember({ welcomed: true });
            open((WELCOME[user.role] || WELCOME.student)(), true);
        }, 900);
        return () => clearTimeout(timer);
    }, [user?.id]);

    // Someone who is stuck: repeated form errors, or hammering the same spot.
    useEffect(() => {
        let errors = 0;
        let invalidAt = 0;
        let clicks = [];

        const offer = () => {
            const path = window.location.pathname;
            const seen = `namariq_tip_${path}`;
            const last = Number(store('sessionStorage', 'namariq_last') || 0);
            if (isOff() || store('sessionStorage', seen) || Date.now() - last < COOLDOWN_MS) return;
            store('sessionStorage', seen, '1');
            store('sessionStorage', 'namariq_last', String(Date.now()));
            setCard((current) => {
                if (current) return current;
                shownAt.current = Date.now();
                return { steps: [tipFor(path)], step: 0, auto: true };
            });
        };
        const failed = () => { if (++errors >= 2) { errors = 0; offer(); } };
        const invalid = () => {
            // one submit fires this once per bad field
            if (Date.now() - invalidAt < 500) return;
            invalidAt = Date.now();
            failed();
        };
        const click = (e) => {
            const now = Date.now();
            clicks = [...clicks.filter((c) => now - c.at < 1500), { at: now, target: e.target }];
            if (clicks.filter((c) => c.target === e.target).length >= 4) { clicks = []; offer(); }
        };
        const ask = () => {
            const here = PAGE_TIPS.find(([pattern]) => pattern.test(window.location.pathname));
            open([...(here ? [here[1]()] : []), ...(WELCOME[user?.role] || WELCOME.guest)()], false);
        };

        const stopError = router.on('error', failed);
        const stopNavigate = router.on('navigate', () => { errors = 0; clicks = []; });
        document.addEventListener('invalid', invalid, true);
        document.addEventListener('click', click, true);
        window.addEventListener(ASK_EVENT, ask);
        return () => {
            stopError();
            stopNavigate();
            document.removeEventListener('invalid', invalid, true);
            document.removeEventListener('click', click, true);
            window.removeEventListener(ASK_EVENT, ask);
        };
    }, [user?.id, user?.role, user?.assistant?.off]);

    if (!card) return null;

    const close = () => {
        if (card.auto && Date.now() - shownAt.current <= DISMISS_MS) {
            store('localStorage', 'namariq_off', '1');
            remember({ off: true });
        }
        setCard(null);
    };
    const lastStep = card.step === card.steps.length - 1;

    return (
        <aside role="dialog" aria-label={tr('Namariq, your assistant')}
            className="u-card u-rise fixed bottom-20 end-3 z-50 w-[min(20rem,calc(100vw-1.5rem))] p-4 shadow-2xl lg:bottom-4">
            <div className="flex items-center gap-3">
                <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xl font-bold text-white">ن</span>
                <span className="min-w-0 flex-1 leading-tight">
                    <span className="block text-sm font-bold">{tr('Namariq')}</span>
                    <span className="u-muted block text-xs">{tr('Your assistant')}</span>
                </span>
                <button type="button" onClick={close} aria-label={tr('Close')} className="rounded-lg p-2 hover:bg-slate-200 dark:hover:bg-slate-700"><X className="h-4 w-4" /></button>
            </div>
            {card.step === 0 && card.steps.length > 1 && (
                <p className="mt-3 text-sm font-semibold">{user ? tr('Hello {0}, I am Namariq. A quick tour:').replace('{0}', user.name.split(' ')[0]) : tr('Hello, I am Namariq. Let me help.')}</p>
            )}
            <p className="mt-2 text-sm leading-relaxed">{card.steps[card.step]}</p>
            <div className="mt-3 flex items-center justify-between gap-2">
                <span className="u-muted text-xs" dir="ltr">{card.steps.length > 1 ? `${card.step + 1} / ${card.steps.length}` : ''}</span>
                <button type="button" className="u-btn u-btn-primary !min-h-0 !px-4 !py-2 !text-sm"
                    onClick={() => (lastStep ? setCard(null) : setCard({ ...card, step: card.step + 1 }))}>
                    {lastStep ? tr('Got it') : tr('Next')}
                </button>
            </div>
        </aside>
    );
}
