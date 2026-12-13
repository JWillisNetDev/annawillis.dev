import { Link } from '@inertiajs/react';

type PostCardProps = {
    post: {
        id: number;
        title: string;
        blurb: string;
        created_at: string;
        updated_at: string;
    };
};

// Example: 1998-03-26T12:00:00Z -> March 26, 1998 at 12:00 PM UTC
function formatTimestamp(timestamp: string) {
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'UTC',
        timeZoneName: 'short',
    }).format(new Date(timestamp));
}

export default function PostCard({ post }: PostCardProps) {
    const wasEdited = post.updated_at !== post.created_at;

    return (
        <article className="flex flex-col gap-3 border-[3px] border-ink bg-peach p-6 shadow-[6px_6px_0_var(--color-ink)]">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                <Link
                    href={`/blog/${post.id}`}
                    className="underline decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                >
                    {post.title}
                </Link>
            </h2>
            <p className="text-sm leading-relaxed">{post.blurb}</p>
            <time
                dateTime={wasEdited ? post.updated_at : post.created_at}
                className="text-xs font-semibold uppercase tracking-wide"
            >
                {wasEdited ? 'Edited At' : 'Created At'}{' '}
                {formatTimestamp(wasEdited ? post.updated_at : post.created_at)}
            </time>
        </article>
    );
}
