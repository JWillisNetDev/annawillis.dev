import { useState } from 'react';
import LinkButton from '../../components/LinkButton';
import MdxRenderer from '../../components/MdxRenderer';
import {
    editableRolesFromPortfolioItems,
    formatDate,
    savePortfolio,
    type EditableChild,
    type EditableRole,
    type PortfolioItemProps,
} from '../../services/portfolio';

type Props = {
    portfolio_items: PortfolioItemProps[];
};

export default function Portfolio({ portfolio_items }: Props) {
    const [roles, setRoles] = useState<EditableRole[]>(() => editableRolesFromPortfolioItems(portfolio_items));
    const [baselineRoles, setBaselineRoles] = useState<EditableRole[]>(() =>
        editableRolesFromPortfolioItems(portfolio_items),
    );
    const [deleteTarget, setDeleteTarget] = useState<
        { kind: 'role'; roleIndex: number } | { kind: 'child'; roleIndex: number; childIndex: number } | null
    >(null);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const hasChanges = JSON.stringify(roles) !== JSON.stringify(baselineRoles);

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
                title: 'New Portfolio Item',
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
                          children: [...role.children, { id: null, title: 'New Project', description: '' }],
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

    const moveChild = (roleIndex: number, childIndex: number, direction: -1 | 1) => {
        setRoles((current) =>
            current.map((role, roleIndexToUpdate) => {
                if (roleIndexToUpdate !== roleIndex) {
                    return role;
                }

                const targetIndex = childIndex + direction;
                if (targetIndex < 0 || targetIndex >= role.children.length) {
                    return role;
                }

                const children = [...role.children];
                [children[childIndex], children[targetIndex]] = [children[targetIndex], children[childIndex]];
                return { ...role, children };
            }),
        );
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
        setProcessing(true);
        setErrors({});
        savePortfolio(roles, {
            onFinish: () => setProcessing(false),
            onError: (pageErrors) => setErrors(pageErrors),
            onSuccess: (savedPortfolioItems) => {
                const savedRoles = editableRolesFromPortfolioItems(savedPortfolioItems);
                setRoles(savedRoles);
                setBaselineRoles(savedRoles);
            },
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
                            Add Portfolio Item
                        </button>
                        <button
                            type="button"
                            onClick={save}
                            disabled={processing || !hasChanges}
                            className="border-[3px] border-ink bg-yellow px-4 py-3 font-bold shadow-[4px_4px_0_var(--color-ink)] disabled:cursor-not-allowed disabled:border-gray-400 disabled:bg-gray-300 disabled:text-gray-600 disabled:shadow-none"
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
                                                aria-label="Portfolio item title"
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
                                            aria-label="Portfolio item subtitle"
                                            value={role.description}
                                            onChange={(event) =>
                                                updateRole(roleIndex, { description: event.currentTarget.value })
                                            }
                                            placeholder="Portfolio item subtitle"
                                            className="mt-2 w-full border-0 border-b-2 border-transparent bg-transparent text-sm leading-relaxed focus:border-ink focus:outline-none"
                                        />
                                        <div className="mt-3 flex flex-wrap gap-3 text-sm">
                                            <label className="flex items-center gap-2 font-bold">
                                                From
                                                <input
                                                    type="date"
                                                    aria-label="Portfolio item start date"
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
                                                    aria-label="Portfolio item end date"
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

                                <div className="mt-4 flex flex-col gap-4 border-l-[3px] border-ink pl-4">
                                    {role.children.map((child, childIndex) => (
                                        <article
                                            key={child.id ?? `new-child-${roleIndex}-${childIndex}`}
                                            className="grid grid-cols-[40px_1fr_40px] gap-3 border-2 border-ink bg-mint p-4"
                                        >
                                            <div className="flex flex-col gap-2">
                                                <button
                                                    type="button"
                                                    aria-label={`Move ${child.title} up`}
                                                    onClick={() => moveChild(roleIndex, childIndex, -1)}
                                                    disabled={childIndex === 0}
                                                    className="grid size-9 place-items-center border-2 border-ink bg-white text-lg font-black disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    ↑
                                                </button>
                                                <button
                                                    type="button"
                                                    aria-label={`Move ${child.title} down`}
                                                    onClick={() => moveChild(roleIndex, childIndex, 1)}
                                                    disabled={childIndex === role.children.length - 1}
                                                    className="grid size-9 place-items-center border-2 border-ink bg-white text-lg font-black disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    ↓
                                                </button>
                                            </div>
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
