import Namariq from '@/Uob/Namariq';
import { tr } from '@/i18n/tr';
import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import DnaField from '@/Uob/DnaField';
import { Brand, LanguageSwitch, ThemeButton } from '@/Uob/ui';

export default function AuthFrame({ title, subtitle, children }) {
    return (
        <div className="relative min-h-screen overflow-hidden">
            <DnaField className="opacity-60" />
            <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
                <Brand />
                <div className="flex gap-2"><LanguageSwitch /><ThemeButton /></div>
            </header>
            <main className="relative z-10 px-4 pb-16 pt-4 lg:ms-[max(1rem,calc((100%-72rem)/2))] lg:max-w-md">
                <Link href="/" className="u-muted mb-3 inline-flex items-center gap-1 text-sm"><ArrowLeft className="h-4 w-4" />{" "}{tr("Welcome page")}</Link>
                <div className="u-card u-rise p-6 shadow-xl sm:p-7">
                    <h1 className="text-2xl font-bold">{title}</h1>
                    <p className="u-muted mb-5 mt-1 text-sm">{subtitle}</p>
                    {children}
                </div>
            </main>
            <Namariq />
        </div>
    );
}
