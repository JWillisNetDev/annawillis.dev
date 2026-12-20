import LinkButton from '../components/LinkButton';

const links = [
    { label: 'Blog', href: '/blog', color: 'bg-peach' },
    { label: 'Portfolio', href: '/portfolio', color: 'bg-mint' },
    { label: 'Contact', href: '/contact', color: 'bg-yellow' },
];

export default function Welcome() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-paper px-6 py-16 text-ink">
            <div className="w-full max-w-3xl text-center">
                <h1 className="mb-10 text-6xl font-black tracking-tight sm:text-8xl">Anna Willis</h1>

                <nav aria-label="Main navigation">
                    <ul className="grid gap-4 sm:grid-cols-3">
                        {links.map(({ label, href, color }) => (
                            <li key={label}>
                                <LinkButton
                                    href={href}
                                    tone={color === 'bg-peach' ? 'peach' : color === 'bg-mint' ? 'mint' : 'yellow'}
                                    size="large"
                                    className="block w-full"
                                >
                                    {label}
                                </LinkButton>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </main>
    );
}
