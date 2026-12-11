import { Form } from '@inertiajs/react';

export default function Login() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-paper px-6 py-16 text-ink">
            <section className="w-full max-w-md border-[3px] border-ink bg-white p-8 shadow-[6px_6px_0_var(--color-ink)]">
                <h1 className="mb-2 text-3xl font-black">Site Owner Login</h1>

                <Form action="/admin/login" method="post">
                    {({ errors, processing }) => (
                        <div className="grid gap-5">
                            <div className="grid gap-2">
                                <label htmlFor="email" className="font-bold">
                                    Email
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="username"
                                    autoFocus
                                    required
                                    aria-invalid={Boolean(errors.email)}
                                    aria-describedby={errors.email ? 'email-error' : undefined}
                                    className="border-2 border-ink bg-paper px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                                />
                                <FormError id="email-error" message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <label htmlFor="password" className="font-bold">
                                    Password
                                </label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    aria-invalid={Boolean(errors.password)}
                                    aria-describedby={errors.password ? 'password-error' : undefined}
                                    className="border-2 border-ink bg-paper px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                                />
                                <FormError id="password-error" message={errors.password} />
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="border-[3px] border-ink bg-yellow px-4 py-3 font-bold shadow-[4px_4px_0_var(--color-ink)] transition-transform hover:-translate-y-0.5 hover:translate-x-0.5 hover:shadow-[3px_3px_0-var(--color-ink)] disabled:cursor-wait disabled:opacity-60"
                            >
                                {processing ? 'Signing in…' : 'Sign in'}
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
