import { Form, Link } from '@inertiajs/react';
import { useState } from 'react';
import MdxRenderer from '../../components/MdxRenderer';

export default function CreatePost() {
    const [content, setContent] = useState('');

    return (
        <main className="min-h-screen bg-paper px-6 py-16 text-ink">
            <section className="mx-auto w-full max-w-6xl border-[3px] border-ink bg-white p-8 shadow-[6px_6px_0_var(--color-ink)] sm:p-12">
                <Link
                    href="/admin"
                    className="mb-6 inline-flex items-center gap-2 border-2 border-ink bg-mint px-3 py-2 font-bold shadow-[3px_3px_0_var(--color-ink)]"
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
                    <span>Admin Panel</span>
                </Link>
                <p className="mb-3 text-sm font-bold uppercase tracking-widest">Administration</p>
                <h1 className="mb-8 text-4xl font-black sm:text-5xl">Create Blog Post</h1>

                <div className="grid gap-8 lg:grid-cols-2">
                    <Form action="/admin/blog" method="post">
                        {({ errors, processing }) => (
                            <div className="grid gap-5">
                                <FormField id="title" label="Title" error={errors.title} required maxLength={255} />
                                <FormField
                                    id="blurb"
                                    label="Blurb"
                                    error={errors.blurb}
                                    required
                                    maxLength={1000}
                                    multiline
                                />
                                <FormField
                                    id="content"
                                    label="Content"
                                    error={errors.content}
                                    required
                                    multiline
                                    value={content}
                                    onChange={setContent}
                                />
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="border-[3px] border-ink bg-yellow px-4 py-3 font-bold shadow-[4px_4px_0_var(--color-ink)] transition-transform hover:-translate-y-0.5 hover:translate-x-0.5 hover:shadow-[3px_3px_0_var(--color-ink)] disabled:cursor-wait disabled:opacity-60"
                                >
                                    {processing ? 'Creating post…' : 'Create Post'}
                                </button>
                            </div>
                        )}
                    </Form>

                    <div aria-labelledby="preview-title">
                        <h2 id="preview-title" className="mb-3 text-2xl font-black">
                            Preview
                        </h2>
                        <section
                            aria-label="Rendered MDX preview"
                            className="min-h-[32rem] border-[3px] border-ink bg-paper p-6"
                        >
                            {content ? (
                                <MdxRenderer source={content} />
                            ) : (
                                <p className="text-sm font-medium">Start writing MDX to see a preview.</p>
                            )}
                        </section>
                    </div>
                </div>
            </section>
        </main>
    );
}

function FormField({
    id,
    label,
    error,
    required,
    maxLength,
    multiline = false,
    value,
    onChange,
}: {
    id: string;
    label: string;
    error: string | undefined;
    required?: boolean;
    maxLength?: number;
    multiline?: boolean;
    value?: string;
    onChange?: (value: string) => void;
}) {
    const sharedProps = {
        id,
        name: id,
        required,
        maxLength,
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? `${id}-error` : undefined,
        className:
            'border-2 border-ink bg-paper px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
    };

    return (
        <div className="grid gap-2">
            <label htmlFor={id} className="font-bold">
                {label}
            </label>
            {multiline ? (
                <textarea
                    {...sharedProps}
                    rows={id === 'content' ? 12 : 4}
                    value={value}
                    onChange={onChange ? (event) => onChange(event.currentTarget.value) : undefined}
                />
            ) : (
                <input {...sharedProps} type="text" />
            )}
            {error ? (
                <p id={`${id}-error`} className="text-sm font-medium text-red-700" role="alert">
                    {error}
                </p>
            ) : null}
        </div>
    );
}
