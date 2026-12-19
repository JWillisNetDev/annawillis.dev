import { usePage } from '@inertiajs/react';
import LinkButton from '../components/LinkButton';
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
                        <LinkButton href="/admin" tone="primary" size="small">
                            Admin Panel
                        </LinkButton>
                        <LinkButton
                            href="/admin/logout"
                            method="post"
                            as="button"
                            tone="error"
                            size="small"
                            className="cursor-pointer"
                        >
                            Log Out
                        </LinkButton>
                    </div>
                </div>
            )}
            {children}
        </>
    );
}
