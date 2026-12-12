import { Link } from '@inertiajs/react';
import PostCard from '../components/PostCard';

type BlogProps = {
    posts: Array<{
        id: number;
        title: string;
        blurb: string;
        created_at: string;
        updated_at: string;
    }>;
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

                <div className="w-full">
                    {posts.map((post, index) => (
                        <div key={post.id}>
                            <PostCard post={post} />
                            {index < posts.length - 1 && <hr className="border-t-2 border-ink" />}
                        </div>
                    ))}
                </div>
            </section>
        </main>
    );
}
