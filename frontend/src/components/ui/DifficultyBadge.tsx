import React from 'react';

interface DifficultyBadgeProps {
  difficulty: 'easy' | 'medium' | 'hard' | string;
  size?: 'sm' | 'md';
  variant?: 'dot' | 'pill';
  className?: string;
}

export const DifficultyBadge: React.FC<DifficultyBadgeProps> = ({
  difficulty,
  size = 'md',
  variant = 'dot',
  className = '',
}) => {
  const diffLower = difficulty?.toLowerCase() || 'medium';

  let label = 'Medium';
  let textColor = 'text-ec-medium';
  let dotColor = 'bg-ec-medium';
  let bgColor = 'bg-ec-medium-bg';

  if (diffLower === 'easy') {
    label = 'Easy';
    textColor = 'text-ec-easy';
    dotColor = 'bg-ec-easy';
    bgColor = 'bg-ec-easy-bg';
  } else if (diffLower === 'hard') {
    label = 'Hard';
    textColor = 'text-ec-hard';
    dotColor = 'bg-ec-hard';
    bgColor = 'bg-ec-hard-bg';
  }

  const sizeText = size === 'sm' ? 'text-[11px]' : 'text-xs';

  if (variant === 'pill') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[3px] font-mono font-medium uppercase tracking-[0.04em] ${sizeText} ${bgColor} ${textColor} ${className}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
        {label}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-sans font-medium ${sizeText} ${textColor} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
      <span>{label}</span>
    </span>
  );
};
