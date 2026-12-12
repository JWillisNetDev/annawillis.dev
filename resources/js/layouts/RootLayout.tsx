import { Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import RootNav from '../components/RootNav';

export default function RootLayout({ children }: { children: ReactNode }) {
    const { authenticated, is_admin } = usePage<{
        authenticated: boolean;
        is_admin: boolean;
    }>().props;
    const [controlsVisible, setControlsVisible] = useState(false);
    const controls = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function updateControlsVisibility(event: MouseEvent) {
            const pointerOnControl = event.target instanceof Node && controls.current?.contains(event.target);
            const controlHasFocus = controls.current?.contains(document.activeElement);

            setControlsVisible(event.clientY <= 16 || Boolean(pointerOnControl) || Boolean(controlHasFocus));
        }

        window.addEventListener('mousemove', updateControlsVisibility);

        return () => window.removeEventListener('mousemove', updateControlsVisibility);
    }, []);

    const showAdminControls = authenticated && is_admin;

    return (
        <>
            <RootNav />
            {showAdminControls && (
                <div
                    ref={controls}
                    onFocusCapture={() => setControlsVisible(true)}
                    className={`fixed right-4 z-50 transition-[top] duration-300 ease-in-out motion-reduce:transition-none [@media(hover:none)]:top-4 ${controlsVisible ? 'top-4' : '-top-16'}`}
                >
                    <div className="flex items-center gap-8">
                        <Link
                            href="/admin"
                            className="border-[3px] border-ink bg-primary px-4 py-2 font-bold text-ink shadow-[3px_3px_0_var(--color-ink)]"
                        >
                            Admin Panel
                        </Link>
                        <Link
                            href="/admin/logout"
                            method="post"
                            as="button"
                            className="cursor-pointer border-[3px] border-ink bg-error px-4 py-2 font-bold text-white shadow-[3px_3px_0_var(--color-ink)]"
                        >
                            Log Out
                        </Link>
                    </div>
                </div>
            )}
            {children}
        </>
    );
}
