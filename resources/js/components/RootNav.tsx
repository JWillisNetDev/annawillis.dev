import { usePage } from '@inertiajs/react';

export default function RootNav() {
    const { authenticated, is_admin } = usePage<{
        authenticated: boolean;
        is_admin: boolean;
    }>().props;

    if (!authenticated || !is_admin) {
        return null;
    }

    return (
        <nav
            aria-label="Account navigation"
            className="fixed left-2 top-2 z-50 border-b-[3px] border-r-[3px] border-ink bg-yellow px-4 py-2 text-sm font-bold text-ink shadow-[3px_3px_0_var(--color-ink)]"
        >
            Logged in as Admin
        </nav>
    );
}
