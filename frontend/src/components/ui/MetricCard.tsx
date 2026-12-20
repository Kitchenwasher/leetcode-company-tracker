import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: string;
  trendPositive?: boolean;
  accentValue?: boolean;
  className?: string;
  onClick?: () => void;
}

/**
 * Single KPI cell. Inside a MetricStrip it stays completely borderless
 * (divided purely by parent hairlines — Anti-Box-Soup).
 */
export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subtitle,
  icon,
  trend,
  trendPositive,
  accentValue = false,
  className = '',
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`px-5 py-4 transition-colors duration-150 ${
        onClick ? 'cursor-pointer hover:bg-ec-sunken/50' : ''
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[11px] font-medium text-ec-ink-3 uppercase tracking-[0.06em]">
          {label}
        </p>
        {icon && <span className="text-ec-ink-3 shrink-0">{icon}</span>}
      </div>

      <div className="mt-2 flex items-baseline gap-2.5">
        <span
          className={`text-2xl sm:text-[28px] font-semibold font-mono font-tabular tracking-[-0.03em] leading-none ${
            accentValue ? 'text-ec-accent' : 'text-ec-ink'
          }`}
        >
          {value}
        </span>
        {trend && (
          <span
            className={`font-mono text-[11px] font-medium px-1.5 py-0.5 rounded-[3px] ${
              trendPositive
                ? 'bg-ec-easy-bg text-ec-easy'
                : 'bg-ec-sunken text-ec-ink-2'
            }`}
          >
            {trend}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="text-xs text-ec-ink-3 font-sans mt-1.5 truncate">
          {subtitle}
        </p>
      )}
    </div>
  );
};

interface MetricStripProps {
  children: React.ReactNode;
  columns?: 2 | 3 | 4;
  className?: string;
}

/**
 * Seamless single-strip KPI container divided strictly by hairlines
 * (eliminates 4 separate bordered boxes).
 */
export const MetricStrip: React.FC<MetricStripProps> = ({
  children,
  columns = 4,
  className = '',
}) => {
  const colClass =
    columns === 2
      ? 'grid-cols-1 sm:grid-cols-2 sm:divide-x'
      : columns === 3
      ? 'grid-cols-1 sm:grid-cols-3 sm:divide-x'
      : 'grid-cols-2 lg:grid-cols-4 lg:divide-x';

  return (
    <div
      className={`rounded-ec-md bg-ec-panel grid ${colClass} divide-y sm:divide-y-0 divide-ec-hairline overflow-hidden ${className}`}
    >
      {children}
    </div>
  );
};
