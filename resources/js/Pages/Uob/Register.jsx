import { Head, Link, useForm } from '@inertiajs/react';
import InputError from '@/Components/InputError';
import AuthFrame from '@/Uob/AuthFrame';

export default function Register() {
    const form = useForm({ role: 'student', name: '', email: '', student_id_no: '', password: '', password_confirmation: '' });

    const submit = (e) => {
        e.preventDefault();
        form.post(route('register'), { onFinish: () => form.reset('password', 'password_confirmation') });
    };

    const field = (name, label, props = {}) => (
        <div>
            <label className="u-label" htmlFor={name}>{label}</label>
            <input id={name} required className="u-input" value={form.data[name]} onChange={(e) => form.setData(name, e.target.value)} {...props} />
            <InputError message={form.errors[name]} className="mt-1" />
        </div>
    );

    return (
        <AuthFrame title="Create your account" subtitle="The administrator approves new accounts before the first sign in.">
            <Head title="Register" />
            <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900" role="group" aria-label="I am a">
                    {[['student', 'Student'], ['teacher', 'Teacher']].map(([value, label]) => (
                        <button key={value} type="button" aria-pressed={form.data.role === value} onClick={() => form.setData('role', value)}
                            className={`rounded-md py-2 text-sm font-semibold transition-all duration-300 ${form.data.role === value ? 'bg-teal-700 text-white' : ''}`}>
                            {label}
                        </button>
                    ))}
                </div>
                <InputError message={form.errors.role} />
                {field('name', 'Full name', { autoComplete: 'name' })}
                {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
                {form.data.role === 'student' && field('student_id_no', 'Student ID number', { required: false, placeholder: 'Optional' })}
                {field('password', 'Password', { type: 'password', autoComplete: 'new-password' })}
                {field('password_confirmation', 'Confirm password', { type: 'password', autoComplete: 'new-password' })}
                <button type="submit" className="u-btn u-btn-primary w-full" disabled={form.processing}>{form.processing ? 'Creating account…' : 'Register'}</button>
                <p className="u-muted text-center text-sm">Already registered? <Link href={route('login')} className="u-accent font-semibold">Sign in</Link></p>
            </form>
        </AuthFrame>
    );
}
