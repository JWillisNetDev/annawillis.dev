import backIcon from '@icons/back.svg';

export const IconRegistry = {
    back: backIcon,
} as const;

export type IconName = keyof typeof IconRegistry;
