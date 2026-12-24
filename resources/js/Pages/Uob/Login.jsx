import { tr } from '@/i18n/tr';
import { useEffect, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff, ShieldAlert } from 'lucide-react';
import InputError from '@/Components/InputError';
import AuthFrame from '@/Uob/AuthFrame';
import { DnaLoader } from '@/Uob/ui';
import { detectDeviceName, getOrCreateDeviceToken } from '@/Utils/deviceDetector';

export default function Login({ status, info, deviceBlocked }) {
    const [show, setShow] = useState(false);
    const form = useForm({ email: deviceBlocked?.email || '', password: '', remember: false, device_token: '', device_name: '' });
    const request = useForm({
        email: deviceBlocked?.email || '', password: '', reason: tr('I changed or upgraded my device'),
        device_token: deviceBlocked?.current_device_token || '', device_name: deviceBlocked?.current_device_name || '',
    });

    useEffect(() => {
        const token = getOrCreateDeviceToken();
        detectDeviceName().then((name) => form.setData((data) => ({ ...data, device_token: token, device_name: name })));
    }, []);

    const submit = (e) => {
        e.preventDefault();
        form.post(route('login'), { onFinish: () => form.reset('password') });
    };

    return (
        <AuthFrame title={tr("Sign in")} subtitle={tr("Students, teachers and staff sign in here.")}>
            <Head title={tr("Sign in")} />

            {status && <p role="status" className="mb-4 rounded-lg border border-teal-600 p-3 text-sm">{tr(status)}</p>}
            {info && <p role="status" className="mb-4 rounded-lg border border-amber-500 p-3 text-sm">{info}</p>}

            {deviceBlocked && (
                <div className="mb-4 rounded-lg border border-rose-500 p-3 text-sm">
                    <p className="flex items-center gap-2 font-bold"><ShieldAlert className="h-4 w-4 text-rose-500" />{" "}{tr("This is not your registered device")}</p>
                    <p className="u-muted mt-1">{tr("Your account is linked to")}{" "}{deviceBlocked.registered_device_name}{tr(". You are on")}{" "}{deviceBlocked.current_device_name}.</p>
                    {deviceBlocked.has_pending_request ? (
                        <p className="mt-2">{tr("Your request for")}{" "}{deviceBlocked.pending_device_name}{" "}{tr("is waiting for the administrator.")}</p>
                    ) : (
                        <form className="mt-3 space-y-2" onSubmit={(e) => { e.preventDefault(); request.post(route('device.request-change')); }}>
                            <input className="u-input" type="password" required placeholder={tr("Your password")} aria-label={tr("Your password")} value={request.data.password} onChange={(e) => request.setData('password', e.target.value)} />
                            <input className="u-input" required aria-label={tr("Reason")} value={request.data.reason} onChange={(e) => request.setData('reason', e.target.value)} />
                            <InputError message={request.errors.password || request.errors.email || request.errors.reason} />
                            <button type="submit" className="u-btn u-btn-plain w-full" disabled={request.processing}>{tr("Ask to use this device")}</button>
                        </form>
                    )}
                </div>
            )}

            <form onSubmit={submit} className="space-y-4">
                <div>
                    <label className="u-label" htmlFor="email">{tr("Email")}</label>
                    <input id="email" type="email" required autoComplete="username" autoFocus className="u-input" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                    <InputError message={form.errors.email} className="mt-1" />
                </div>
                <div>
                    <label className="u-label" htmlFor="password">{tr("Password")}</label>
                    <div className="relative">
                        <input id="password" type={show ? 'text' : 'password'} required autoComplete="current-password" className="u-input pe-11" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} />
                        <button type="button" onClick={() => setShow(!show)} aria-label={show ? tr("Hide password") : tr("Show password")} className="u-muted absolute inset-y-0 end-0 px-3">
                            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                    </div>
                    <InputError message={form.errors.password} className="mt-1" />
                </div>
                <div className="flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2"><input type="checkbox" className="rounded" checked={form.data.remember} onChange={(e) => form.setData('remember', e.target.checked)} />{" "}{tr("Remember me")}</label>
                    <Link href={route('password.request')} className="u-accent font-semibold">{tr("Forgot password?")}</Link>
                </div>
                <button type="submit" className="u-btn u-btn-primary w-full" disabled={form.processing}>
                    {form.processing ? tr("Signing in…") : tr("Sign in")}
                </button>
                {form.processing && <div className="flex justify-center"><DnaLoader label={tr("Signing in")} /></div>}
            </form>

            <p className="u-muted mb-2 mt-6 text-center text-sm">{tr("New here?")}</p>
            <Link href={route('register')} className="u-btn u-btn-plain w-full">{tr("Register as student or teacher")}</Link>
        </AuthFrame>
    );
}
