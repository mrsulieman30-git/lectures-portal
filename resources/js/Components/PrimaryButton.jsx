export default function PrimaryButton({
    className = '',
    disabled,
    children,
    ...props
}) {
    return (
        <button
            {...props}
            className={
                `inline-flex items-center justify-center rounded-xl border border-transparent bg-gradient-to-r from-brand to-brand-two px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm shadow-brand/30 transition duration-150 ease-in-out hover:brightness-105 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 active:scale-95 disabled:opacity-50 disabled:pointer-events-none ${className}`
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
