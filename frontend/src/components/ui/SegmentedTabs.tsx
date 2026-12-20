import React from 'react';
import { motion } from 'framer-motion';

export interface SegmentedTabItem<T extends string = string> {
  value: T;
  label: string;
  count?: number | string;
}

interface SegmentedTabsProps<T extends string = string> {
  items: SegmentedTabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function SegmentedTabs<T extends string = string>({
  items,
  value,
  onChange,
  layoutId,
  size = 'sm',
  className = '',
}: SegmentedTabsProps<T>) {
  const pad = size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-[13px]';

  return (
    <div
      className={`inline-flex items-center gap-0.5 p-0.5 rounded-ec bg-ec-sunken ${className}`}
      role="tablist"
    >
      {items.map((item) => {
        const isActive = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.value)}
            className={`relative ${pad} rounded-[3px] font-medium font-sans transition-colors cursor-pointer whitespace-nowrap ${
              isActive ? 'text-ec-ink font-semibold' : 'text-ec-ink-2 hover:text-ec-ink'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-[3px] bg-ec-panel"
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              <span>{item.label}</span>
              {item.count !== undefined && (
                <span className="font-mono text-[10px] text-ec-ink-3 font-tabular">
                  {item.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
