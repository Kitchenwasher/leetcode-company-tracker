import React from 'react';
import { Timeframe, CompanyMeta } from '../types';
import { Flame, Clock, Calendar, History, Globe, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isTimeframePro } from '../utils/tierPermissions';
import { sounds } from '../utils/sound';

interface TimeframeTabsProps {
  selectedTimeframe: Timeframe;
  onSelectTimeframe: (tf: Timeframe) => void;
  companyMeta?: CompanyMeta;
}

const TIMEFRAMES: { id: Timeframe; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'thirty-days', label: 'Last 30 Days', shortLabel: '30 Days', icon: Flame },
  { id: 'three-months', label: 'Last 3 Months', shortLabel: '3 Months', icon: Clock },
  { id: 'six-months', label: 'Last 6 Months', shortLabel: '6 Months', icon: Calendar },
  { id: 'more-than-six-months', label: '1 Year+', shortLabel: '1 Year+', icon: History },
  { id: 'all', label: 'All Time', shortLabel: 'All Time', icon: Globe },
];

export const TimeframeTabs: React.FC<TimeframeTabsProps> = ({
  selectedTimeframe,
  onSelectTimeframe,
  companyMeta,
}) => {
  const { isPro, setShowSubscriptionModal } = useAuth();

  const getCount = (id: Timeframe): number | null => {
    if (!companyMeta) return null;
    switch (id) {
      case 'thirty-days':
        return companyMeta.thirtyDaysCount;
      case 'three-months':
        return companyMeta.threeMonthsCount;
      case 'six-months':
        return companyMeta.sixMonthsCount;
      case 'all':
        return companyMeta.allCount;
      default:
        return null;
    }
  };

  const handleTabClick = (id: Timeframe) => {
    if (!isPro && isTimeframePro(id)) {
      sounds.playTimerAlert();
      setShowSubscriptionModal(true);
      return;
    }
    sounds.playClick();
    onSelectTimeframe(id);
  };

  return (
    <div className="flex items-center gap-1 p-1 bg-surface border border-border rounded-[2px] overflow-x-auto no-scrollbar font-mono">
      {TIMEFRAMES.map(({ id, label, shortLabel, icon: Icon }) => {
        const isSelected = selectedTimeframe === id;
        const count = getCount(id);
        const isLocked = !isPro && isTimeframePro(id);

        return (
          <button
            key={id}
            onClick={() => handleTabClick(id)}
            title={isLocked ? 'Pro Exclusive: Unlock 30d/90d recency frequency filters' : label}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-ec text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              isSelected
                ? 'bg-ec-panel text-ec-ink font-semibold'
                : isLocked
                ? 'text-ec-ink-3 hover:text-ec-medium'
                : 'text-ec-ink-2 hover:text-ec-ink hover:bg-ec-sunken/70'
            }`}
          >
            {isLocked ? (
              <Lock className="w-3.5 h-3.5 text-ec-medium shrink-0" />
            ) : (
              <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-ec-accent' : id === 'thirty-days' ? 'text-ec-medium' : 'text-ec-ink-3'}`} />
            )}
            <span className="hidden sm:inline">{label}</span>
            <span className="sm:hidden">{shortLabel}</span>
            {isLocked && (
              <span className="font-mono text-[9px] px-1 py-0.5 rounded-[2px] bg-ec-medium-bg text-ec-medium font-semibold uppercase tracking-wider">
                PRO
              </span>
            )}
            {count !== null && count > 0 && !isLocked && (
              <span
                className={`font-mono text-[10px] font-tabular px-1.5 py-0.5 rounded-[2px] ${
                  isSelected ? 'bg-ec-contrast text-ec-on-contrast' : 'bg-ec-sunken text-ec-ink-3'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

