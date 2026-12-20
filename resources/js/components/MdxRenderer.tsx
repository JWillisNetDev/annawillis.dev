import { evaluate } from '@mdx-js/mdx';
import { MDXProvider } from '@mdx-js/react';
import { useEffect, useState, type ComponentType, type ReactNode } from 'react';
import * as runtime from 'react/jsx-runtime';

type MdxRendererProps = {
    source: string;
};

type MdxContent = ComponentType<Record<string, never>>;

const components = {
    h1: ({ children }: { children?: ReactNode }) => (
        <h1 className="mt-8 text-4xl leading-tight font-black first:mt-0">{children}</h1>
    ),
    h2: ({ children }: { children?: ReactNode }) => (
        <h2 className="mt-7 text-3xl leading-tight font-black first:mt-0">{children}</h2>
    ),
    h3: ({ children }: { children?: ReactNode }) => (
        <h3 className="mt-6 text-2xl leading-tight font-bold first:mt-0">{children}</h3>
    ),
    h4: ({ children }: { children?: ReactNode }) => (
        <h4 className="mt-5 text-xl leading-tight font-bold first:mt-0">{children}</h4>
    ),
    h5: ({ children }: { children?: ReactNode }) => (
        <h5 className="mt-4 text-lg leading-tight font-bold first:mt-0">{children}</h5>
    ),
    h6: ({ children }: { children?: ReactNode }) => (
        <h6 className="mt-4 text-base leading-tight font-bold uppercase first:mt-0">{children}</h6>
    ),
    p: ({ children }: { children?: ReactNode }) => (
        <p className="mt-4 leading-7 whitespace-pre-wrap first:mt-0">{children}</p>
    ),
    a: ({ children, href }: { children?: ReactNode; href?: string }) => (
        <a
            href={href}
            className="font-bold underline decoration-2 underline-offset-4"
            rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
        >
            {children}
        </a>
    ),
    ul: ({ children }: { children?: ReactNode }) => (
        <ul className="mt-4 pl-6 first:mt-0" style={{ listStyleType: 'disc', listStylePosition: 'outside' }}>
            {children}
        </ul>
    ),
    ol: ({ children }: { children?: ReactNode }) => (
        <ol className="mt-4 pl-6 first:mt-0" style={{ listStyleType: 'decimal', listStylePosition: 'outside' }}>
            {children}
        </ol>
    ),
    li: ({ children }: { children?: ReactNode }) => (
        <li className="mt-1" style={{ display: 'list-item' }}>
            {children}
        </li>
    ),
    blockquote: ({ children }: { children?: ReactNode }) => (
        <blockquote className="mt-4 border-l-4 border-ink pl-4 font-serif italic first:mt-0">{children}</blockquote>
    ),
    code: ({ children }: { children?: ReactNode }) => (
        <code className="bg-paper px-1 py-0.5 font-mono text-sm">{children}</code>
    ),
    pre: ({ children }: { children?: ReactNode }) => (
        <pre className="mt-4 overflow-x-auto border-2 border-ink bg-paper p-4 first:mt-0">{children}</pre>
    ),
    hr: () => <hr className="my-8 border-t-2 border-ink" />,
};

export default function MdxRenderer({ source }: MdxRendererProps) {
    const [Content, setContent] = useState<MdxContent | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        const timeout = window.setTimeout(() => {
            void evaluate(source, runtime)
                .then((module) => {
                    if (!cancelled) {
                        setContent(() => module.default as MdxContent);
                        setError(null);
                    }
                })
                .catch((caught: unknown) => {
                    if (!cancelled) {
                        setContent(null);
                        setError(caught instanceof Error ? caught.message : 'Unable to render MDX.');
                    }
                });
        }, 200);

        return () => {
            cancelled = true;
            window.clearTimeout(timeout);
        };
    }, [source]);

    if (error) {
        return (
            <p className="text-sm font-bold text-red-700" role="alert">
                MDX preview error: {error}
            </p>
        );
    }

    if (!Content) {
        return (
            <p className="text-sm font-medium" role="status" aria-live="polite">
                Rendering preview…
            </p>
        );
    }

    return (
        <MDXProvider components={components}>
            <article className="mdx-content text-ink [&_h1]:mt-8 [&_h1]:text-4xl [&_h1]:leading-tight [&_h1]:font-black [&_h1]:first:mt-0 [&_h2]:mt-7 [&_h2]:text-3xl [&_h2]:leading-tight [&_h2]:font-black [&_h2]:first:mt-0 [&_h3]:mt-6 [&_h3]:text-2xl [&_h3]:leading-tight [&_h3]:font-bold [&_h3]:first:mt-0 [&_h4]:mt-5 [&_h4]:text-xl [&_h4]:leading-tight [&_h4]:font-bold [&_h4]:first:mt-0 [&_h5]:mt-4 [&_h5]:text-lg [&_h5]:leading-tight [&_h5]:font-bold [&_h5]:first:mt-0 [&_h6]:mt-4 [&_h6]:text-base [&_h6]:leading-tight [&_h6]:font-bold [&_h6]:uppercase [&_h6]:first:mt-0 [&_p]:mt-4 [&_p]:leading-7 [&_p]:first:mt-0">
                <Content />
            </article>
        </MDXProvider>
    );
}
