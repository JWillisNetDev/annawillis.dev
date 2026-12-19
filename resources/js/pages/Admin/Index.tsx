import LinkButton from '../../components/LinkButton';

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
                    <LinkButton href="/admin/blog" tone="yellow">
                        Create Blog Post
                    </LinkButton>
                    <LinkButton href="/admin/portfolio" tone="mint">
                        Manage Portfolio
                    </LinkButton>
                    <LinkButton href="/" tone="primary">
                        Navigate to Home
                    </LinkButton>
                    {/* The password reset button should always be located at the bottom of the container. */}
                    <LinkButton href="/admin/reset-password" tone="error">
                        Reset Password
                    </LinkButton>
                </div>
            </section>
        </main>
    );
}
