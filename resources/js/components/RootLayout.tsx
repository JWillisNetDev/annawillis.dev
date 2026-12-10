import type { ReactNode } from 'react';
import RootNav from './RootNav';

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <>
            <RootNav />
            {children}
        </>
    );
}
