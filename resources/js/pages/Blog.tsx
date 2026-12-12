import { Link } from '@inertiajs/react';
import PostCard from '../components/PostCard';

type BlogProps = {
    posts: {
        data: Array<{
            id: number;
            title: string;
            blurb: string;
            created_at: string;
            updated_at: string;
        }>;
        links: Array<{
            url: string | null;
            label: string;
            page?: number;
            active: boolean;
        }>;
    };
};

export default function Blog({ posts }: BlogProps) {
    return (
        <main className="grid min-h-screen grid-cols-[clamp(1.5rem,8vw,8rem)_minmax(0,48rem)_clamp(1.5rem,8vw,8rem)] justify-center bg-paper py-16 text-ink">
            <section className="col-start-2 flex w-full flex-col items-start gap-6">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 border-[3px] border-ink bg-yellow px-4 py-2 font-bold shadow-[4px_4px_0_var(--color-ink)] transition-transform hover:-translate-y-1 hover:translate-x-1 hover:shadow-[2px_2px_0_var(--color-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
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
                    <span>Go Home</span>
                </Link>
                <h1 className="text-5xl font-black tracking-tight sm:text-7xl">Blog</h1>

                <div className="flex w-full flex-col gap-4">
                    {posts.data.map((post) => (
                        <PostCard key={post.id} post={post} />
                    ))}
                </div>

                {posts.links.length > 0 && (
                    <nav aria-label="Blog pagination" className="flex flex-wrap justify-center gap-3">
                        {posts.links.map((link, index) =>
                            link.url ? (
                                <Link
                                    key={`${link.page ?? 'link'}-${index}-${link.url}`}
                                    href={link.url}
                                    preserveScroll
                                    aria-current={link.active ? 'page' : undefined}
                                    className={`min-w-11 border-[3px] border-ink px-3 py-2 text-center font-bold shadow-[3px_3px_0_var(--color-ink)] transition-transform hover:-translate-y-1 hover:translate-x-1 hover:shadow-[1px_1px_0_var(--color-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink ${
                                        link.active ? 'bg-yellow' : 'bg-mint'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ) : (
                                <span
                                    key={`ellipsis-${index}`}
                                    className="min-w-11 border-[3px] border-ink bg-paper px-3 py-2 text-center font-bold shadow-[3px_3px_0_var(--color-ink)]"
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ),
                        )}
                    </nav>
                )}
            </section>
        </main>
    );
}
