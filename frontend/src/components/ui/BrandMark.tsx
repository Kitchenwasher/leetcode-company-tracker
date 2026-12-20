import React from 'react';

interface BrandMarkProps {
  showWordmark?: boolean;
  showBadge?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  showWordmark = true,
  showBadge = false,
  size = 'md',
  className = '',
}) => {
  const iconDim = size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-8 h-8' : 'w-6 h-6';
  const textSize = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-[15px]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 32 32"
        className={`${iconDim} shrink-0`}
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="4" fill="var(--ec-contrast)" />
        <rect x="7" y="7" width="8" height="8" rx="1" fill="var(--ec-on-contrast)" />
        <rect x="17" y="17" width="8" height="8" rx="1" fill="var(--ec-accent)" />
        <path
          d="M8.5 23.5L23.5 8.5"
          stroke="var(--ec-accent)"
          strokeWidth="2.8"
          strokeLinecap="square"
        />
      </svg>
      {showWordmark && (
        <span className={`${textSize} font-sans font-bold tracking-[-0.03em] text-ec-ink leading-none`}>
          Edge<span className="text-ec-accent">Case</span>
        </span>
      )}
      {showBadge && (
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] px-1.5 py-0.5 rounded-[3px] bg-ec-sunken text-ec-ink-2 font-medium leading-none">
          v2
        </span>
      )}
    </span>
  );
};
