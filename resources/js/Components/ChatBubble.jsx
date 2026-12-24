import { tr } from '@/i18n/tr';
import { Link } from '@inertiajs/react';
import { MessageSquare } from 'lucide-react';
import { useEffect, useState } from 'react';

/** Shortcut to the Messages page with the unread count. */
export default function ChatBubble() {
    const [unread, setUnread] = useState(0);

    useEffect(() => {
        const load = () => fetch('/chat/unread-count', { headers: { Accept: 'application/json' } })
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => d && setUnread(d.unread_count))
            .catch(() => {});
        load();
        const timer = setInterval(load, 20000);
        return () => clearInterval(timer);
    }, []);

    if (route().current('chat.index')) return null;

    return (
        <Link href={route('chat.index')} aria-label={tr("Open messages")} className="fixed bottom-5 end-5 z-40 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-white shadow-xl hover:bg-brand-dark">
            <MessageSquare className="w-6 h-6" />
            {unread > 0 && <span className="absolute -top-1.5 -end-1.5 min-w-[20px] rounded-full bg-black px-1 text-center text-[11px] font-black">{unread}</span>}
        </Link>
    );
}
