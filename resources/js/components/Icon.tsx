import { IconRegistry, type IconName } from './IconRegistry';

type IconProps = {
    name: IconName;
    className?: string;
};

export default function Icon({ name, className = 'size-5' }: IconProps) {
    return (
        <span
            aria-hidden="true"
            className={`inline-block bg-current ${className}`}
            style={{
                maskImage: `url("${IconRegistry[name]}")`,
                maskRepeat: 'no-repeat',
                maskPosition: 'center',
                maskSize: 'contain',
                WebkitMaskImage: `url("${IconRegistry[name]}")`,
                WebkitMaskRepeat: 'no-repeat',
                WebkitMaskPosition: 'center',
                WebkitMaskSize: 'contain',
            }}
        />
    );
}
