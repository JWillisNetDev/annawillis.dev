import { router } from '@inertiajs/react';

export type PortfolioItemProps = {
    id: number;
    title: string;
    description: string | null;
    date_start: string;
    date_end: string;
    order: number;
    children?: PortfolioItemProps[];
};

export type EditableChild = {
    id: number | null;
    title: string;
    description: string;
};

export type EditableRole = {
    id: number | null;
    title: string;
    description: string;
    date_start: string;
    date_end: string;
    children: EditableChild[];
};

export type SavePortfolio = {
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

export type PortfolioSaveCallbacks = {
    onFinish: () => void;
    onError: (errors: Record<string, string>) => void;
    onSuccess: (portfolioItems: PortfolioItemProps[]) => void;
};

export function dateInputValue(timestamp: string) {
    return timestamp ? timestamp.slice(0, 10) : '';
}

export function timestampFromDate(value: string) {
    return value ? `${value}T00:00:00Z` : '';
}

export function formatDate(value: string) {
    if (!value) {
        return 'Present';
    }

    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        timeZone: 'UTC',
    }).format(new Date(`${value}T00:00:00Z`));
}

export function editableRolesFromPortfolioItems(portfolioItems: PortfolioItemProps[]): EditableRole[] {
    return portfolioItems.map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description ?? '',
        date_start: dateInputValue(item.date_start),
        date_end: dateInputValue(item.date_end),
        children: (item.children ?? []).map((child) => ({
            id: child.id,
            title: child.title,
            description: child.description ?? '',
        })),
    }));
}

export function savePayloadFromRoles(roles: EditableRole[]): SavePortfolio {
    return {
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
}

export function savePortfolio(roles: EditableRole[], callbacks: PortfolioSaveCallbacks) {
    router.put('/admin/portfolio', savePayloadFromRoles(roles), {
        preserveScroll: true,
        onFinish: callbacks.onFinish,
        onError: callbacks.onError,
        onSuccess: (page) => {
            if (Array.isArray(page.props.portfolio_items)) {
                callbacks.onSuccess(page.props.portfolio_items as PortfolioItemProps[]);
            }
        },
    });
}
