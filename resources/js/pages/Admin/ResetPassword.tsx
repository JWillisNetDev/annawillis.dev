import { Form } from '@inertiajs/react';

export default function ResetPassword() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-paper px-6 py-16 text-ink">
            <section className="w-full max-w-md border-[3px] border-ink bg-white p-8 shadow-[6px_6px_0_var(--color-ink)]">
                <p className="mb-3 text-sm font-bold uppercase tracking-widest">Administration</p>
                <h1 className="mb-6 text-3xl font-black">Reset Password</h1>

                <Form action="/admin/reset-password" method="post">
                    {({ errors, processing }) => (
                        <div className="grid gap-5">
                            <div className="grid gap-2">
                                <label htmlFor="current_password" className="font-bold">
                                    Old Password
                                </label>
                                <input
                                    id="current_password"
                                    name="current_password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    aria-invalid={Boolean(errors.current_password)}
                                    aria-describedby={errors.current_password ? 'current-password-error' : undefined}
                                    className="border-2 border-ink bg-paper px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                                />
                                <FormError id="current-password-error" message={errors.current_password} />
                            </div>

                            <div className="grid gap-2">
                                <label htmlFor="password" className="font-bold">
                                    New Password
                                </label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="new-password"
                                    required
                                    aria-invalid={Boolean(errors.password)}
                                    aria-describedby={errors.password ? 'password-error' : undefined}
                                    className="border-2 border-ink bg-paper px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                                />
                                <FormError id="password-error" message={errors.password} />
                            </div>

                            <div className="grid gap-2">
                                <label htmlFor="password_confirmation" className="font-bold">
                                    Verify New Password
                                </label>
                                <input
                                    id="password_confirmation"
                                    name="password_confirmation"
                                    type="password"
                                    autoComplete="new-password"
                                    required
                                    aria-invalid={Boolean(errors.password_confirmation)}
                                    aria-describedby={errors.password_confirmation ? 'password-confirmation-error' : undefined}
                                    className="border-2 border-ink bg-paper px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                                />
                                <FormError
                                    id="password-confirmation-error"
                                    message={errors.password_confirmation}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="border-[3px] border-ink bg-yellow px-4 py-3 font-bold shadow-[4px_4px_0_var(--color-ink)] transition-transform hover:-translate-y-0.5 hover:translate-x-0.5 hover:shadow-[3px_3px_0-var(--color-ink)] disabled:cursor-wait disabled:opacity-60"
                            >
                                {processing ? 'Changing password…' : 'Change Password'}
                            </button>
                        </div>
                    )}
                </Form>
            </section>
        </main>
    );
}

function FormError({ id, message }: { id: string; message: string | undefined }) {
    if (!message) {
        return null;
    }

    return (
        <p id={id} className="text-sm font-medium text-red-700" role="alert">
            {message}
        </p>
    );
}
