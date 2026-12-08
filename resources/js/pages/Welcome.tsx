import { Link } from '@inertiajs/react';

const links = [
    { label: 'Blog', href: '/blog', color: 'bg-peach' },
    { label: 'Portfolio', href: '/portfolio', color: 'bg-mint' },
    { label: 'Contact', href: '/contact', color: 'bg-yellow' },
];

export default function Welcome() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-paper px-6 py-16 text-ink">
            <div className="w-full max-w-3xl text-center">
                <h1 className="mb-10 text-6xl font-black tracking-tight sm:text-8xl">
                    Anna Willis
                </h1>

                <nav aria-label="Main navigation">
                    <ul className="grid gap-4 sm:grid-cols-3">
                        {links.map(({ label, href, color }) => (
                            <li key={label}>
                                <Link
                                    href={href}
                                    className={`block border-[3px] border-ink ${color} px-6 py-5 text-xl font-bold shadow-[5px_5px_0_var(--color-ink)] transition-transform hover:-translate-y-1 hover:translate-x-1 hover:shadow-[3px_3px_0_var(--color-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink`}
                                >
                                    {label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </main>
    );
}
