import { tr } from '@/i18n/tr';
export default function InputError({ message, className = '', ...props }) {
    return message ? (
        <p
            {...props}
            className={'text-sm text-red-600 ' + className}
        >
            {tr(message)}
        </p>
    ) : null;
}
