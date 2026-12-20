import React from 'react';
import { Check, Circle, Clock, RotateCcw, Award } from 'lucide-react';
import { ProblemStatus } from '../../types';

interface StatusBadgeProps {
  status: ProblemStatus | string;
  compact?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  compact = false,
  className = '',
}) => {
  switch (status) {
    case 'solved':
      return (
        <span className={`inline-flex items-center gap-1.5 text-xs font-medium text-ec-easy ${className}`}>
          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
          {!compact && <span>Solved</span>}
        </span>
      );
    case 'mastered':
      return (
        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold text-ec-easy ${className}`}>
          <Award className="w-3.5 h-3.5" />
          {!compact && <span>Mastered</span>}
        </span>
      );
    case 'in-progress':
      return (
        <span className={`inline-flex items-center gap-1.5 text-xs font-medium text-ec-medium ${className}`}>
          <Clock className="w-3.5 h-3.5" />
          {!compact && <span>Active</span>}
        </span>
      );
    case 'review':
      return (
        <span className={`inline-flex items-center gap-1.5 text-xs font-medium text-ec-accent ${className}`}>
          <RotateCcw className="w-3.5 h-3.5" />
          {!compact && <span>Due</span>}
        </span>
      );
    default:
      return (
        <span className={`inline-flex items-center gap-1.5 text-xs text-ec-ink-3 ${className}`}>
          <Circle className="w-3 h-3" />
          {!compact && <span>Todo</span>}
        </span>
      );
  }
};
