import { Link } from '@inertiajs/react';
import type { ComponentProps, ReactNode } from 'react';

type Tone = 'yellow' | 'mint' | 'peach' | 'primary' | 'error' | 'paper';
type Size = 'small' | 'medium' | 'large';

type LinkButtonProps = Omit<ComponentProps<typeof Link>, 'children' | 'size' | 'className'> & {
    children?: ReactNode;
    tone?: Tone;
    size?: Size;
    back?: boolean;
    className?: string;
};

const tones: Record<Tone, string> = {
    yellow: 'bg-yellow',
    mint: 'bg-mint',
    peach: 'bg-peach',
    primary: 'bg-primary',
    error: 'bg-error text-white',
    paper: 'bg-paper',
};

const sizes: Record<Size, string> = {
    small: 'px-3 py-2 text-sm',
    medium: 'px-4 py-3',
    large: 'px-6 py-5 text-xl',
};

export default function LinkButton({
    children,
    tone = 'yellow',
    size = 'medium',
    back = false,
    className = '',
    ...props
}: LinkButtonProps) {
    return (
        <Link
            {...props}
            className={`inline-flex items-center justify-center gap-2 border-[3px] border-ink font-bold shadow-[4px_4px_0_var(--color-ink)] transition-transform hover:-translate-y-0.5 hover:translate-x-0.5 hover:shadow-[3px_3px_0_var(--color-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink ${tones[tone]} ${sizes[size]} ${className}`}
        >
            {back && (
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-5">
                    <path
                        d="M16 10H4m0 0 5-5M4 10l5 5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            )}
            {children}
        </Link>
    );
}
