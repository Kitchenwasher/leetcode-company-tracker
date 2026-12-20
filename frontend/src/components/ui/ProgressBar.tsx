import React from 'react';

interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  sublabel?: string;
  color?: 'primary' | 'ink' | 'emerald' | 'amber' | 'rose' | 'blue';
  size?: 'sm' | 'md' | 'lg';
  showPercentage?: boolean;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  label,
  sublabel,
  color = 'primary',
  size = 'md',
  showPercentage = true,
  className = '',
}) => {
  const safeMax = max > 0 ? max : 1;
  const percentage = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

  const colorStyles = {
    primary: 'bg-ec-accent',
    ink: 'bg-ec-ink',
    emerald: 'bg-ec-easy',
    amber: 'bg-ec-medium',
    rose: 'bg-ec-hard',
    blue: 'bg-ec-ink-2',
  };

  const heightStyles = {
    sm: 'h-1',
    md: 'h-1.5',
    lg: 'h-2',
  };

  return (
    <div className={`space-y-1.5 w-full ${className}`}>
      {(label || showPercentage) && (
        <div className="flex items-center justify-between text-xs font-sans">
          <div className="flex items-center gap-1.5">
            {label && <span className="font-medium text-ec-ink">{label}</span>}
            {sublabel && <span className="text-ec-ink-3 font-mono text-[11px]">{sublabel}</span>}
          </div>
          {showPercentage && (
            <span className="font-medium text-ec-ink-2 font-mono text-[11px] font-tabular">
              {percentage}%
            </span>
          )}
        </div>
      )}
      <div className={`w-full rounded-[2px] bg-ec-sunken overflow-hidden ${heightStyles[size]}`}>
        <div
          className={`h-full rounded-[2px] transition-all duration-300 ease-out ${colorStyles[color]}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
