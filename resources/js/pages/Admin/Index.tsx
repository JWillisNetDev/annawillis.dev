import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

interface Props {
    name: string;
}

export default function Index({ name }: Props) {
    const [logoutVisible, setLogoutVisible] = useState(false);
    const logoutControl = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function updateLogoutVisibility(event: MouseEvent) {
            const pointerOnControl = event.target instanceof Node && logoutControl.current?.contains(event.target);
            const controlHasFocus = logoutControl.current?.contains(document.activeElement);

            setLogoutVisible(event.clientY <= 24 || Boolean(pointerOnControl) || Boolean(controlHasFocus));
        }

        window.addEventListener('mousemove', updateLogoutVisibility);

        return () => window.removeEventListener('mousemove', updateLogoutVisibility);
    }, []);

    return (
        <main className="min-h-screen bg-paper px-6 py-16 text-ink">
            <div
                ref={logoutControl}
                onFocusCapture={() => setLogoutVisible(true)}
                className={`fixed right-4 z-50 transition-[top] duration-300 ease-in-out motion-reduce:transition-none [@media(hover:none)]:top-0 ${logoutVisible ? 'top-0' : '-top-12'}`}
            >
                <Link
                    href="/admin/logout"
                    method="post"
                    as="button"
                    className="cursor-pointer border-[3px] border-ink bg-error px-4 py-2 font-bold text-white shadow-[3px_3px_0_var(--color-ink)]"
                >
                    Log Out
                </Link>
            </div>
            <section className="mx-auto w-full max-w-4xl border-[3px] border-ink bg-white p-8 shadow-[6px_6px_0_var(--color-ink)] sm:p-12">
                <p className="mb-3 text-sm font-bold uppercase tracking-widest">Administration</p>
                <h1 className="text-4xl font-black sm:text-5xl">Welcome, {name}</h1>
                <div className="mt-8 flex justify-center">
                    <Link
                        href="/admin/reset-password"
                        className="border-[3px] border-ink bg-error px-4 py-3 font-bold text-white shadow-[4px_4px_0_var(--color-ink)]"
                    >
                        Reset Password
                    </Link>
                </div>
            </section>
        </main>
    );
}
