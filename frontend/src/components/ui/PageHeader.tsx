import React from 'react';

interface PageHeaderProps {
  title: string;
  serifAccent?: string;
  description?: string;
  badge?: string;
  indexLabel?: string;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  serifAccent,
  description,
  badge,
  indexLabel,
  actions,
  className = '',
}) => {
  return (
    <header
      className={`flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-ec-hairline ${className}`}
    >
      <div className="space-y-1.5 min-w-0">
        {indexLabel && (
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ec-ink-3 font-medium">
            {indexLabel}
          </p>
        )}
        <div className="flex items-baseline gap-3 flex-wrap">
          <h1 className="text-2xl sm:text-[30px] font-bold text-ec-ink tracking-[-0.03em] leading-tight font-sans">
            {title}
            {serifAccent && (
              <>
                {' '}
                <span className="font-serif italic font-normal text-[1.12em] text-ec-ink-2 tracking-[-0.01em]">
                  {serifAccent}
                </span>
              </>
            )}
          </h1>
          {badge && (
            <span className="font-mono text-[11px] font-medium text-ec-ink-2 bg-ec-sunken px-2 py-0.5 rounded-[3px] font-tabular">
              {badge}
            </span>
          )}
        </div>
        {description && (
          <p className="text-sm text-ec-ink-2 font-sans max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {actions}
        </div>
      )}
    </header>
  );
};
