// The language is fixed for the life of the page (switching reloads it), so tr() is
// safe to call anywhere, including in module-level constants.
import ar from './ar';

const root = typeof document !== 'undefined' ? document.documentElement : null;

export const isArabic = root?.lang === 'ar';

/** Locale for dates: Arabic words with the familiar 0-9 digits. */
export const dateLocale = () => (isArabic ? 'ar-u-nu-latn' : 'en-GB');

const fill = (text, args) => text.replace(/\{(\d)\}/g, (all, i) => (i < args.length ? args[i] ?? '' : all));

// Keys containing {0} also match finished sentences sent by the server.
let patterns;
const match = (text) => {
    patterns ??= Object.keys(ar)
        .filter((key) => /\{\d\}/.test(key) && key.replace(/\{\d\}|\W/g, '').length > 5)
        .sort((a, b) => b.length - a.length)
        .map((key) => ({
            key,
            order: [...key.matchAll(/\{(\d)\}/g)].map((m) => Number(m[1])),
            test: new RegExp(`^${key.split(/\{\d\}/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)')}$`, 's'),
        }));

    for (const { key, order, test } of patterns) {
        const found = text.match(test);
        if (found) {
            const args = [];
            order.forEach((index, i) => { args[index] = tr(found[i + 1]); });
            return fill(ar[key], args);
        }
    }
    return null;
};

export function tr(text, ...args) {
    if (typeof text !== 'string') return text;
    if (!isArabic) return args.length ? fill(text, args) : text;

    const key = text.trim().replace(/\s+/g, ' ');
    if (ar[key] !== undefined) return fill(ar[key], args.map((a) => (typeof a === 'string' ? tr(a) : a)));
    if (args.length) return fill(text, args);

    return (key && match(key)) || text;
}
