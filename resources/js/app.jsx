import { tr } from '@/i18n/tr';
import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

import { LanguageProvider } from '@/Context/LanguageContext';
import { ThemeProvider } from '@/Context/ThemeContext';
import PwaPrompt from '@/Components/PwaPrompt';
import { PageLoader } from '@/Uob/ui';

let appName = import.meta.env.VITE_APP_NAME || 'Laravel';

// Register Service Worker for PWA
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch((err) => {
            console.warn('PWA ServiceWorker registration failed: ', err);
        });
    });
}

createInertiaApp({
    title: (title) => `${tr(title)} - ${tr(appName)}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);
        const { portal } = props.initialPage.props;
        if (portal?.academics) appName = portal.name;
        document.getElementById('boot')?.remove();

        root.render(
            <ThemeProvider>
                <LanguageProvider>
                    <App {...props} />
                    {portal?.academics ? <PageLoader /> : <PwaPrompt />}
                </LanguageProvider>
            </ThemeProvider>
        );
    },
    progress: {
        color: document.documentElement.classList.contains('uob') ? '#0d9488' : '#FF5E36',
    },
});
