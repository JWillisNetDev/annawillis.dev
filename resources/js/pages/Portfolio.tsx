import LinkButton from '../components/LinkButton';
import MdxRenderer from '../components/MdxRenderer';

type PortfolioItemProps = {
    id: number;
    title: string;
    description: string | null;
    date_start: string;
    date_end: string;
    order: number;
    children?: PortfolioItemProps[];
};

type PortfolioProps = {
    portfolio_items: PortfolioItemProps[];
};

// Formatted date example: March 1998
function formatDate(timestamp: string) {
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        timeZone: 'UTC',
    }).format(new Date(timestamp));
}

export default function Portfolio({ portfolio_items }: PortfolioProps) {
    const renderItem = (item: PortfolioItemProps, nested = false) => {
        const children = item.children ?? [];

        return (
            <article
                key={item.id}
                className={`flex flex-col gap-3 border-[3px] border-ink p-5 shadow-[5px_5px_0_var(--color-ink)] ${
                    nested ? 'bg-mint' : 'bg-peach'
                }`}
            >
                <div className="flex items-baseline justify-between gap-4">
                    <h2 className={nested ? 'text-xl font-bold' : 'text-2xl font-bold sm:text-3xl'}>{item.title}</h2>
                    {!nested && (
                        <time
                            dateTime={item.date_start}
                            className="shrink-0 text-sm font-semibold uppercase tracking-wide"
                        >
                            {formatDate(item.date_start)} - {formatDate(item.date_end)}
                        </time>
                    )}
                </div>
                {item.description &&
                    (nested ? (
                        <MdxRenderer source={item.description} />
                    ) : (
                        <p className="leading-relaxed">{item.description}</p>
                    ))}
                {children.length > 0 && (
                    <div className="flex flex-col gap-4 border-l-[3px] border-ink pl-4 pt-2">
                        {children.map((child) => renderItem(child, true))}
                    </div>
                )}
            </article>
        );
    };

    return (
        <main className="grid min-h-screen grid-cols-[clamp(1.5rem,8vw,8rem)_minmax(0,48rem)_clamp(1.5rem,8vw,8rem)] justify-center bg-paper py-16 text-ink">
            <section className="col-start-2 flex w-full flex-col items-start gap-6">
                <LinkButton href="/" back>
                    Go Home
                </LinkButton>
                <h1 className="text-5xl font-black tracking-tight sm:text-7xl">Portfolio</h1>

                {portfolio_items.length > 0 ? (
                    <div className="flex w-full flex-col gap-6">{portfolio_items.map((item) => renderItem(item))}</div>
                ) : (
                    <p className="text-lg">No portfolio items yet.</p>
                )}
            </section>
        </main>
    );
}
