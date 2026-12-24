import { isArabic, tr } from '@/i18n/tr';
import { useEffect, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Download, Languages, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/Context/ThemeContext';

export function DnaLoader({ label = 'Loading' }) {
    return (
        <span className="dna-loader" role="status" aria-label={label}>
            {Array.from({ length: 7 }, (_, i) => <i key={i} />)}
        </span>
    );
}

/** Shows the helix while a page takes more than a moment to arrive. */
export function PageLoader() {
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        let timer;
        const stop = () => { clearTimeout(timer); setBusy(false); };
        const offStart = router.on('start', () => { clearTimeout(timer); timer = setTimeout(() => setBusy(true), 220); });
        const offFinish = router.on('finish', stop);
        return () => { clearTimeout(timer); offStart(); offFinish(); };
    }, []);

    if (!busy) return null;

    return (
        <div className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center">
            <div className="u-card u-rise flex flex-col items-center gap-2 px-6 py-4 shadow-xl">
                <DnaLoader />
                <span className="u-muted text-sm">{tr("Loading…")}</span>
            </div>
        </div>
    );
}

export function Brand({ href = '/' }) {
    return (
        <Link href={href} className="flex items-center gap-2.5">
            <img src="/brand/uob-mark.svg" alt="" className="h-9 w-9 shrink-0" />
            <span className="leading-tight max-[420px]:hidden">
                <span className="block text-base font-bold">{tr("UOB Bioinformatics")}</span>
                <span className="u-muted block text-xs">{tr("University of Bahri · Batch 7")}</span>
            </span>
        </Link>
    );
}

/** Always shows the other language, written in that language. Saved and remembered. */
export function LanguageSwitch() {
    const next = isArabic ? 'en' : 'ar';

    return (
        <button type="button" lang={next} className="u-btn u-btn-plain !min-h-0 !px-3 !py-2 !text-sm"
            onClick={() => window.axios.post(route('locale.update'), { locale: next }).then(() => {
                const url = new URL(window.location.href);
                url.searchParams.delete('lang');
                window.location.replace(url);
            })}>
            <Languages className="h-4 w-4" /> {isArabic ? 'English' : 'العربية'}
        </button>
    );
}

export function ThemeButton() {
    const { isDark, toggleTheme } = useTheme();

    return (
        <button type="button" onClick={toggleTheme} className="u-btn u-btn-plain !min-h-0 !p-2.5" aria-label={isDark ? tr("Switch to light mode") : tr("Switch to dark mode")}>
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
    );
}

// The browser offers installation once, early; keep it for whenever the person asks.
let installEvent = null;
const listeners = new Set();
if (typeof window !== 'undefined') {
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        installEvent = e;
        listeners.forEach((l) => l(true));
    });
}

/** A quiet button, shown only when this browser can install the app. Nothing pops up. */
export function InstallButton({ className = 'u-btn u-btn-plain' }) {
    const [ready, setReady] = useState(Boolean(installEvent));

    useEffect(() => {
        listeners.add(setReady);
        return () => listeners.delete(setReady);
    }, []);

    if (!ready) return null;

    return (
        <button type="button" className={className} onClick={async () => { installEvent.prompt(); await installEvent.userChoice; installEvent = null; setReady(false); }}>
            <Download className="h-4 w-4" />{" "}{tr("Install app")}</button>
    );
}
