import { Link } from '@inertiajs/react';
import MdxRenderer from '../../components/MdxRenderer';

type Post = {
    id: number;
    title: string;
    blurb: string;
    content: string;
    created_at: string;
    updated_at: string;
};

export default function Show({ post }: { post: Post }) {
    const wasEdited = post.updated_at !== post.created_at;
    const timestamp = wasEdited ? post.updated_at : post.created_at;

    return (
        <main className="grid min-h-screen grid-cols-[clamp(1.5rem,8vw,8rem)_minmax(0,48rem)_clamp(1.5rem,8vw,8rem)] justify-center bg-paper py-16 text-ink">
            <article className="col-start-2 w-full">
                <Link
                    href="/blog"
                    className="mb-8 inline-flex items-center gap-2 border-[3px] border-ink bg-yellow px-4 py-2 font-bold shadow-[4px_4px_0_var(--color-ink)]"
                >
                    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-5">
                        <path
                            d="M16 10H4m0 0 5-5M4 10l5 5"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                    <span>Blog</span>
                </Link>

                <header className="mb-10 border-[3px] border-ink bg-peach p-8 shadow-[6px_6px_0_var(--color-ink)] sm:p-12">
                    <h1 className="text-4xl font-black sm:text-6xl">{post.title}</h1>
                    <p className="mt-5 text-lg leading-relaxed">{post.blurb}</p>
                    <time dateTime={timestamp} className="mt-6 block text-xs font-semibold uppercase tracking-wide">
                        {wasEdited ? 'Edited At' : 'Created At'} {timestamp}
                    </time>
                </header>

                <section className="border-[3px] border-ink bg-white p-8 shadow-[6px_6px_0_var(--color-ink)] sm:p-12">
                    <MdxRenderer source={post.content} />
                </section>
            </article>
        </main>
    );
}
