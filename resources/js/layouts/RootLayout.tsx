import type { ReactNode } from 'react';
import RootNav from '../components/RootNav';

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <>
            <RootNav />
            {children}
        </>
    );
}
