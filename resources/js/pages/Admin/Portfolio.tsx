import { router } from '@inertiajs/react';
import { useState, type DragEvent } from 'react';
import LinkButton from '../../components/LinkButton';
import MdxRenderer from '../../components/MdxRenderer';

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

type EditableChild = {
    id: number | null;
    title: string;
    description: string;
};

type EditableRole = {
    id: number | null;
    title: string;
    description: string;
    date_start: string;
    date_end: string;
    children: EditableChild[];
};

type SavePortfolio = {
    portfolio_items: Array<{
        id: number | null;
        title: string;
        description: string | null;
        date_start: string;
        date_end: string;
        children: Array<{
            id: number | null;
            title: string;
            description: string | null;
        }>;
    }>;
};

function dateInputValue(timestamp: string) {
    return timestamp ? timestamp.slice(0, 10) : '';
}

function timestampFromDate(value: string) {
    return value ? `${value}T00:00:00Z` : '';
}

function formatDate(value: string) {
    if (!value) {
        return 'Present';
    }

    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        timeZone: 'UTC',
    }).format(new Date(`${value}T00:00:00Z`));
}

export default function Portfolio({ portfolio_items }: Props) {
    const [roles, setRoles] = useState<EditableRole[]>(() =>
        portfolio_items.map((item) => ({
            id: item.id,
            title: item.title,
            description: item.description ?? '',
            date_start: dateInputValue(item.date_start),
            date_end: dateInputValue(item.date_end),
            children: item.children.map((child) => ({
                id: child.id,
                title: child.title,
                description: child.description ?? '',
            })),
        })),
    );
    const [deleteTarget, setDeleteTarget] = useState<
        { kind: 'role'; roleIndex: number } | { kind: 'child'; roleIndex: number; childIndex: number } | null
    >(null);
    const [draggedChild, setDraggedChild] = useState<{ roleIndex: number; childIndex: number } | null>(null);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const updateRole = (roleIndex: number, patch: Partial<EditableRole>) => {
        setRoles((current) => current.map((role, index) => (index === roleIndex ? { ...role, ...patch } : role)));
    };

    const updateChild = (roleIndex: number, childIndex: number, patch: Partial<EditableChild>) => {
        setRoles((current) =>
            current.map((role, roleIndexToUpdate) =>
                roleIndexToUpdate === roleIndex
                    ? {
                          ...role,
                          children: role.children.map((child, index) =>
                              index === childIndex ? { ...child, ...patch } : child,
                          ),
                      }
                    : role,
            ),
        );
    };

    const addRole = () => {
        const today = new Date().toISOString().slice(0, 10);
        setRoles((current) => [
            ...current,
            {
                id: null,
                title: 'New Role',
                description: '',
                date_start: today,
                date_end: today,
                children: [],
            },
        ]);
    };

    const addChild = (roleIndex: number) => {
        setRoles((current) =>
            current.map((role, index) =>
                index === roleIndex
                    ? {
                          ...role,
                          children: [...role.children, { id: null, title: 'New Item', description: '' }],
                      }
                    : role,
            ),
        );
    };

    const moveRole = (roleIndex: number, direction: -1 | 1) => {
        setRoles((current) => {
            const targetIndex = roleIndex + direction;
            if (targetIndex < 0 || targetIndex >= current.length) {
                return current;
            }

            const reordered = [...current];
            [reordered[roleIndex], reordered[targetIndex]] = [reordered[targetIndex], reordered[roleIndex]];
            return reordered;
        });
    };

    const dropChild = (event: DragEvent<HTMLElement>, targetRoleIndex: number, targetChildIndex: number) => {
        event.preventDefault();
        event.stopPropagation();
        if (!draggedChild) {
            return;
        }

        setRoles((current) => {
            const next = current.map((role) => ({ ...role, children: [...role.children] }));
            const source = next[draggedChild.roleIndex];
            const [child] = source.children.splice(draggedChild.childIndex, 1);
            if (!child) {
                return current;
            }

            const target = next[targetRoleIndex];
            let insertionIndex = targetChildIndex;
            if (draggedChild.roleIndex === targetRoleIndex && draggedChild.childIndex < targetChildIndex) {
                insertionIndex -= 1;
            }
            target.children.splice(Math.max(0, insertionIndex), 0, child);
            return next;
        });
        setDraggedChild(null);
    };

    const confirmDelete = () => {
        if (!deleteTarget) {
            return;
        }

        if (deleteTarget.kind === 'role') {
            setRoles((current) => current.filter((_, index) => index !== deleteTarget.roleIndex));
        } else {
            setRoles((current) =>
                current.map((role, roleIndex) =>
                    roleIndex === deleteTarget.roleIndex
                        ? {
                              ...role,
                              children: role.children.filter((_, index) => index !== deleteTarget.childIndex),
                          }
                        : role,
                ),
            );
        }
        setDeleteTarget(null);
    };

    const save = () => {
        const payload: SavePortfolio = {
            portfolio_items: roles.map((role) => ({
                id: role.id,
                title: role.title,
                description: role.description || null,
                date_start: timestampFromDate(role.date_start),
                date_end: timestampFromDate(role.date_end),
                children: role.children.map((child) => ({
                    id: child.id,
                    title: child.title,
                    description: child.description || null,
                })),
            })),
        };
        setProcessing(true);
        setErrors({});
        router.put('/admin/portfolio', payload, {
            preserveScroll: true,
            onFinish: () => setProcessing(false),
            onError: (pageErrors) => setErrors(pageErrors),
        });
    };

    return (
        <main className="min-h-screen bg-paper px-6 py-16 text-ink">
            <section className="mx-auto w-full max-w-5xl border-[3px] border-ink bg-white p-8 shadow-[6px_6px_0_var(--color-ink)] sm:p-12">
                <LinkButton href="/admin" tone="mint" size="small" back className="mb-6">
                    Admin Panel
                </LinkButton>
                <p className="mb-3 text-sm font-bold uppercase tracking-widest">Administration</p>
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <h1 className="text-4xl font-black sm:text-5xl">Manage Portfolio</h1>
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={addRole}
                            className="border-[3px] border-ink bg-mint px-4 py-3 font-bold shadow-[4px_4px_0_var(--color-ink)]"
                        >
                            Add Role
                        </button>
                        <button
                            type="button"
                            onClick={save}
                            disabled={processing}
                            className="border-[3px] border-ink bg-yellow px-4 py-3 font-bold shadow-[4px_4px_0_var(--color-ink)] disabled:cursor-wait disabled:opacity-60"
                        >
                            {processing ? 'Saving…' : 'Save'}
                        </button>
                    </div>
                </div>

                {errors.portfolio_items ? (
                    <p className="mb-5 text-sm font-bold text-red-700" role="alert">
                        {errors.portfolio_items}
                    </p>
                ) : null}

                {roles.length > 0 ? (
                    <div className="flex flex-col gap-6">
                        {roles.map((role, roleIndex) => (
                            <article
                                key={role.id ?? `new-role-${roleIndex}`}
                                className="border-[3px] border-ink bg-peach p-5 shadow-[4px_4px_0_var(--color-ink)]"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-baseline justify-between gap-3">
                                            <input
                                                aria-label="Job or role title"
                                                value={role.title}
                                                onChange={(event) =>
                                                    updateRole(roleIndex, { title: event.currentTarget.value })
                                                }
                                                className="min-w-0 flex-1 border-0 border-b-2 border-transparent bg-transparent text-2xl font-black focus:border-ink focus:outline-none"
                                            />
                                            <span className="shrink-0 text-sm font-bold">
                                                {formatDate(role.date_start)} - {formatDate(role.date_end)}
                                            </span>
                                        </div>
                                        <input
                                            aria-label="Role subtitle"
                                            value={role.description}
                                            onChange={(event) =>
                                                updateRole(roleIndex, { description: event.currentTarget.value })
                                            }
                                            placeholder="Role subtitle"
                                            className="mt-2 w-full border-0 border-b-2 border-transparent bg-transparent text-sm leading-relaxed focus:border-ink focus:outline-none"
                                        />
                                        <div className="mt-3 flex flex-wrap gap-3 text-sm">
                                            <label className="flex items-center gap-2 font-bold">
                                                From
                                                <input
                                                    type="date"
                                                    aria-label="Role start date"
                                                    value={role.date_start}
                                                    onChange={(event) =>
                                                        updateRole(roleIndex, { date_start: event.currentTarget.value })
                                                    }
                                                    className="border-2 border-ink bg-white px-2 py-1"
                                                />
                                            </label>
                                            <label className="flex items-center gap-2 font-bold">
                                                To
                                                <input
                                                    type="date"
                                                    aria-label="Role end date"
                                                    value={role.date_end}
                                                    onChange={(event) =>
                                                        updateRole(roleIndex, { date_end: event.currentTarget.value })
                                                    }
                                                    className="border-2 border-ink bg-white px-2 py-1"
                                                />
                                            </label>
                                        </div>
                                    </div>
                                    <div className="flex shrink-0 gap-2">
                                        <button
                                            type="button"
                                            aria-label={`Move ${role.title} up`}
                                            disabled={roleIndex === 0}
                                            onClick={() => moveRole(roleIndex, -1)}
                                            className="grid size-9 place-items-center border-2 border-ink bg-white text-lg font-black disabled:opacity-40"
                                        >
                                            ↑
                                        </button>
                                        <button
                                            type="button"
                                            aria-label={`Move ${role.title} down`}
                                            disabled={roleIndex === roles.length - 1}
                                            onClick={() => moveRole(roleIndex, 1)}
                                            className="grid size-9 place-items-center border-2 border-ink bg-white text-lg font-black disabled:opacity-40"
                                        >
                                            ↓
                                        </button>
                                        <button
                                            type="button"
                                            aria-label={`Delete ${role.title}`}
                                            onClick={() => setDeleteTarget({ kind: 'role', roleIndex })}
                                            className="grid size-9 place-items-center border-2 border-ink bg-white font-black"
                                        >
                                            ×
                                        </button>
                                    </div>
                                </div>

                                <div
                                    className="mt-4 flex flex-col gap-4 border-l-[3px] border-ink pl-4"
                                    onDragOver={(event) => event.preventDefault()}
                                    onDrop={(event) => dropChild(event, roleIndex, role.children.length)}
                                >
                                    {role.children.map((child, childIndex) => (
                                        <article
                                            key={child.id ?? `new-child-${roleIndex}-${childIndex}`}
                                            draggable
                                            onDragStart={() => setDraggedChild({ roleIndex, childIndex })}
                                            onDragEnd={() => setDraggedChild(null)}
                                            onDragOver={(event) => event.preventDefault()}
                                            onDrop={(event) => dropChild(event, roleIndex, childIndex)}
                                            className="grid grid-cols-[40px_1fr_40px] gap-3 border-2 border-ink bg-mint p-4"
                                        >
                                            <button
                                                type="button"
                                                aria-label={`Drag ${child.title} to reorder`}
                                                className="cursor-grab border-2 border-ink bg-white text-lg font-black"
                                                title="Drag to reorder"
                                            >
                                                ⋮⋮
                                            </button>
                                            <div className="grid gap-3">
                                                <input
                                                    aria-label="Portfolio item title"
                                                    value={child.title}
                                                    onChange={(event) =>
                                                        updateChild(roleIndex, childIndex, {
                                                            title: event.currentTarget.value,
                                                        })
                                                    }
                                                    className="border-0 border-b-2 border-transparent bg-transparent text-xl font-black focus:border-ink focus:outline-none"
                                                />
                                                <textarea
                                                    aria-label="Portfolio item MDX description"
                                                    value={child.description}
                                                    onChange={(event) =>
                                                        updateChild(roleIndex, childIndex, {
                                                            description: event.currentTarget.value,
                                                        })
                                                    }
                                                    rows={5}
                                                    placeholder="MDX description"
                                                    className="border-2 border-ink bg-white px-3 py-2 leading-relaxed focus:outline-2 focus:outline-offset-2"
                                                />
                                                {child.description ? (
                                                    <div className="border-2 border-ink bg-paper p-4">
                                                        <MdxRenderer source={child.description} />
                                                    </div>
                                                ) : null}
                                            </div>
                                            <button
                                                type="button"
                                                aria-label={`Delete ${child.title}`}
                                                onClick={() =>
                                                    setDeleteTarget({ kind: 'child', roleIndex, childIndex })
                                                }
                                                className="grid size-9 place-items-center border-2 border-ink bg-white font-black"
                                            >
                                                ×
                                            </button>
                                        </article>
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => addChild(roleIndex)}
                                    className="mt-4 border-[3px] border-ink bg-mint px-4 py-2 font-bold"
                                >
                                    Add Item
                                </button>
                            </article>
                        ))}
                    </div>
                ) : (
                    <p className="border-[3px] border-ink bg-paper p-5 text-lg">No portfolio items yet.</p>
                )}
            </section>

            {deleteTarget ? (
                <div
                    className="fixed inset-0 z-50 grid place-items-center bg-ink/70 p-6"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-title"
                >
                    <div className="w-full max-w-md border-[3px] border-ink bg-white p-6 shadow-[6px_6px_0_var(--color-ink)]">
                        <h2 id="delete-title" className="text-2xl font-black">
                            Delete portfolio item?
                        </h2>
                        <p className="mt-3 leading-relaxed">
                            This item will be removed from the portfolio when you save.
                        </p>
                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setDeleteTarget(null)}
                                className="border-[3px] border-ink bg-white px-4 py-2 font-bold"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={confirmDelete}
                                className="border-[3px] border-ink bg-red-400 px-4 py-2 font-bold"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </main>
    );
}
