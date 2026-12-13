import { Link } from '@inertiajs/react';

interface Props {
    name: string;
}

export default function Index({ name }: Props) {
    return (
        <main className="min-h-screen bg-paper px-6 py-16 text-ink">
            <section className="mx-auto w-full max-w-4xl border-[3px] border-ink bg-white p-8 shadow-[6px_6px_0_var(--color-ink)] sm:p-12">
                <p className="mb-3 text-sm font-bold uppercase tracking-widest">Administration</p>
                <h1 className="text-4xl font-black sm:text-5xl">Welcome, {name}</h1>
                <div className="mt-8 flex flex-col items-center gap-4">
                    <Link
                        href="/admin/blog"
                        className="border-[3px] border-ink bg-yellow px-4 py-3 font-bold text-ink shadow-[4px_4px_0_var(--color-ink)]"
                    >
                        Create Blog Post
                    </Link>
                    <Link
                        href="/"
                        className="border-[3px] border-ink bg-primary px-4 py-3 font-bold text-ink shadow-[4px_4px_0_var(--color-ink)]"
                    >
                        Navigate to Home
                    </Link>
                    {/* The password reset button should always be located at the bottom of the container. */}
                    <Link
                        href="/admin/reset-password"
                        className="border-[3px] border-ink bg-error px-4 py-3 font-bold text-white shadow-[4px_4px_0_var(--color-ink)]"
                    >
                        Reset Password
                    </Link>
                </div>
            </section>
        </main>
    );
}
