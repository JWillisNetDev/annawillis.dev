import LinkButton from '../../components/LinkButton';

type PortfolioItemProps = {
    id: number;
    title: string;
    description: string | null;
    date_start: string;
    date_end: string;
    order: number;
    children: PortfolioItemProps[];
};

type Props = {
    portfolio_items: PortfolioItemProps[];
};

// Formatted date example: 03/26/1998 becomes "Mar 1998".
function formatDate(timestamp: string) {
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        timeZone: 'UTC',
    }).format(new Date(timestamp));
}

export default function Portfolio({ portfolio_items }: Props) {
    const renderItem = (item: PortfolioItemProps, nested = false) => (
        <article
            key={item.id}
            className={`border-[3px] border-ink p-5 shadow-[4px_4px_0_var(--color-ink)] ${
                nested ? 'bg-mint' : 'bg-peach'
            }`}
        >
            <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-4">
                    <h2 className={nested ? 'text-xl font-bold' : 'text-2xl font-bold'}>{item.title}</h2>
                    <span className="shrink-0 border-2 border-ink bg-white px-2 py-1 text-sm font-bold">
                        Order {item.order}
                    </span>
                </div>
                {item.description && <p className="leading-relaxed">{item.description}</p>}
                <time dateTime={item.date_start} className="text-sm font-semibold uppercase tracking-wide">
                    {formatDate(item.date_start)} - {formatDate(item.date_end)}
                </time>
            </div>
            {item.children.length > 0 && (
                <div className="mt-4 flex flex-col gap-4 border-l-[3px] border-ink pl-4">
                    {item.children.map((child) => renderItem(child, true))}
                </div>
            )}
        </article>
    );

    return (
        <main className="min-h-screen bg-paper px-6 py-16 text-ink">
            <section className="mx-auto w-full max-w-5xl border-[3px] border-ink bg-white p-8 shadow-[6px_6px_0_var(--color-ink)] sm:p-12">
                <LinkButton href="/admin" tone="mint" size="small" back className="mb-6">
                    Admin Panel
                </LinkButton>
                <p className="mb-3 text-sm font-bold uppercase tracking-widest">Administration</p>
                <h1 className="mb-8 text-4xl font-black sm:text-5xl">Manage Portfolio</h1>

                {portfolio_items.length > 0 ? (
                    <div className="flex flex-col gap-6">{portfolio_items.map((item) => renderItem(item))}</div>
                ) : (
                    <p className="border-[3px] border-ink bg-paper p-5 text-lg">No portfolio items yet.</p>
                )}
            </section>
        </main>
    );
}
