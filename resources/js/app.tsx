import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';
import RootLayout from './components/RootLayout';

void createInertiaApp({
    serverHead: true,
    progress: {
        color: '#F53003',
    },
    layout: () => RootLayout,
});

if (import.meta.env.DEV && typeof document !== 'undefined') {
    document.addEventListener('laravel:restarted', (event) => {
        event.preventDefault();
        router.reload();
    });
}
