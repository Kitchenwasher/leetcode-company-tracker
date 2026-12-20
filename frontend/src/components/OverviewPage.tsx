import React, { useState, useMemo } from 'react';
import {
  ArrowRight,
  Flame,
  RotateCcw,
  Target,
  CheckCircle2,
  Play,
} from 'lucide-react';
import { Question, UserStoreState, CompanyMeta } from '../types';
import { sounds } from '../utils/sound';
import { useAuth } from '../context/AuthContext';
import { calculateStreaks, getTodayKey, isDueForReview } from '../services/storage';
import { getCompanyDisplayName } from './CompanyLogo';
import { Button } from './ui/Button';
import { MetricStrip, MetricCard } from './ui/MetricCard';
import { SegmentedTabs } from './ui/SegmentedTabs';
import { DifficultyBadge } from './ui/DifficultyBadge';
import { StatusBadge } from './ui/StatusBadge';

interface OverviewPageProps {
  questions: Question[];
  companies?: Record<string, CompanyMeta>;
  store: UserStoreState;
  onNavigateToQuestions: () => void;
  onNavigateToProblem: (id: number | string) => void;
  onNavigateToCompany?: (slug: string) => void;
  onOpenMockModal?: () => void;
}

export const getDateKey = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const parseFrequencyPct = (raw: string | number | undefined, fallback = 0): number => {
  if (typeof raw === 'number' && !Number.isNaN(raw)) return Math.round(raw);
  if (typeof raw === 'string') {
    const n = parseFloat(raw.replace('%', ''));
    if (!Number.isNaN(n)) return Math.round(n);
  }
  return fallback;
};

export const OverviewPage: React.FC<OverviewPageProps> = ({
  questions,
  store,
  onNavigateToQuestions,
  onNavigateToProblem,
}) => {
  const { user } = useAuth();
  const [timeframe, setTimeframe] = useState<'7' | '14' | '30'>('7');

  // Unified live activity across activityLog & solved progress
  const unifiedActivity = useMemo(() => {
    const activity: Record<string, number> = { ...(store.activityLog || {}) };
    Object.values(store.progress || {}).forEach((p) => {
      if ((p?.status === 'solved' || p?.status === 'mastered') && p?.lastSolvedAt) {
        try {
          const dateKey = getDateKey(new Date(p.lastSolvedAt));
          if (!activity[dateKey]) {
            activity[dateKey] = 1;
          }
        } catch {}
      }
    });
    return activity;
  }, [store.activityLog, store.progress]);

  const { currentStreak, longestStreak } = useMemo(
    () => calculateStreaks(unifiedActivity),
    [unifiedActivity]
  );

  const todayKey = getTodayKey();
  const todaySolved = unifiedActivity[todayKey] || 0;
  const targetGoal = user.dailyTarget || store.dailyGoal || 5;
  const totalQuestionsCount = questions.length || 3399;

  const { solvedCount, dueCount } = useMemo(() => {
    let solved = 0;
    let due = 0;
    Object.values(store.progress || {}).forEach((p) => {
      if (p?.status === 'solved' || p?.status === 'mastered') solved++;
      if (p && isDueForReview(p)) due++;
    });
    return { solvedCount: solved, dueCount: due };
  }, [store.progress]);

  const solvedPct = ((solvedCount / Math.max(1, totalQuestionsCount)) * 100).toFixed(1);

  // Activity bar chart calculation
  const { chartBars, periodSolved, targetLinePct } = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const now = new Date();
    const numDays = parseInt(timeframe, 10) || 7;
    const raw: { day: string; key: string; count: number; isToday: boolean }[] = [];
    let total = 0;

    for (let offset = numDays - 1; offset >= 0; offset--) {
      const d = new Date();
      d.setDate(now.getDate() - offset);
      const key = getDateKey(d);
      const count = unifiedActivity[key] || 0;
      total += count;
      raw.push({
        day: numDays === 7 ? days[d.getDay()] : `${d.getMonth() + 1}/${d.getDate()}`,
        key,
        count,
        isToday: key === todayKey,
      });
    }

    const maxCount = Math.max(...raw.map((b) => b.count), targetGoal, 5);
    const yMax = Math.ceil(maxCount / 5) * 5;
    const bars = raw.map((b) => ({
      ...b,
      heightPct: b.count > 0 ? Math.max(10, Math.round((b.count / yMax) * 100)) : 4,
    }));

    return {
      chartBars: bars,
      periodSolved: total,
      targetLinePct: Math.min(92, Math.round((targetGoal / yMax) * 100)),
    };
  }, [unifiedActivity, timeframe, todayKey, targetGoal]);

  // 11-week consistency heatmap
  const { heatmapCols, monthLabels } = useMemo(() => {
    const cols = 11;
    const now = new Date();
    const currentDay = (now.getDay() + 6) % 7; // Mon=0..Sun=6
    const grid: { count: number; key: string; dateStr: string; isFuture: boolean }[][] = [];
    const months: { col: number; label: string }[] = [];
    let lastMonth = '';

    for (let c = 0; c < cols; c++) {
      const weekOffset = cols - 1 - c;
      const colCells = [];
      for (let r = 0; r < 7; r++) {
        const d = new Date(now);
        const daysAgo = weekOffset * 7 + (currentDay - r);
        d.setDate(now.getDate() - daysAgo);
        const key = getDateKey(d);
        const count = daysAgo < 0 ? 0 : unifiedActivity[key] || 0;
        if (r === 0) {
          const mLabel = d.toLocaleDateString('en-US', { month: 'short' });
          if (mLabel !== lastMonth) {
            months.push({ col: c, label: mLabel });
            lastMonth = mLabel;
          }
        }
        colCells.push({
          count,
          key,
          dateStr: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          isFuture: daysAgo < 0,
        });
      }
      grid.push(colCells);
    }

    return { heatmapCols: grid, monthLabels: months };
  }, [unifiedActivity]);

  const getHeatBg = (count: number) => {
    if (count === 0) return 'var(--ec-heat-0)';
    if (count === 1) return 'var(--ec-heat-1)';
    if (count <= 2) return 'var(--ec-heat-2)';
    if (count <= 4) return 'var(--ec-heat-3)';
    return 'var(--ec-heat-4)';
  };

  // Up Next recommendation
  const upNext = useMemo(() => {
    const inProgress = Object.entries(store.progress || {}).find(
      ([, p]) => p?.status === 'in-progress'
    );
    if (inProgress) {
      const q = questions.find((item) => String(item.id) === inProgress[0]);
      if (q) {
        return {
          id: q.id,
          label: 'IN PROGRESS',
          title: q.title,
          difficulty: q.difficulty,
          meta: q.topics?.[0] ? `${q.topics[0]} · Pick up where you left off` : 'Resume your active draft',
        };
      }
    }

    const dueEntry = Object.entries(store.progress || {}).find(
      ([, p]) => p && isDueForReview(p)
    );
    if (dueEntry) {
      const q = questions.find((item) => String(item.id) === dueEntry[0]);
      if (q) {
        return {
          id: q.id,
          label: 'DUE FOR REVIEW',
          title: q.title,
          difficulty: q.difficulty,
          meta: 'Scheduled by spaced repetition',
        };
      }
    }

    const targetSlug = (store.selectedCompany || 'google').toLowerCase();
    const topTargetQ = questions.find(
      (q) =>
        q.companies?.[targetSlug] &&
        (!store.progress[String(q.id)] || store.progress[String(q.id)].status === 'todo')
    ) || questions[0];

    if (topTargetQ) {
      const freq = parseFrequencyPct(topTargetQ.companies?.[targetSlug]?.frequency, 0);
      return {
        id: topTargetQ.id,
        label: `RECOMMENDED · ${getCompanyDisplayName(targetSlug).toUpperCase()}`,
        title: topTargetQ.title,
        difficulty: topTargetQ.difficulty,
        meta: freq
          ? `High frequency (${freq}%) · ${topTargetQ.topics?.[0] || 'Core Pattern'}`
          : topTargetQ.topics?.[0] || 'High-yield interview question',
      };
    }

    return null;
  }, [store.progress, store.selectedCompany, questions]);

  // Recent Activity rows (live from store, or crisp starter sample when empty)
  const recentRows = useMemo(() => {
    const activeEntries = Object.entries(store.progress || {})
      .filter(([, p]) => p && (p.status === 'solved' || p.status === 'mastered' || p.status === 'in-progress' || p.status === 'review'))
      .map(([id, p]) => ({
        id,
        status: p.status,
        ts: p.lastSolvedAt ? new Date(p.lastSolvedAt).getTime() : 0,
      }))
      .sort((a, b) => b.ts - a.ts)
      .slice(0, 6);

    if (activeEntries.length > 0) {
      return activeEntries.map((entry) => {
        const q = questions.find((item) => String(item.id) === entry.id);
        const firstComp = Object.keys(q?.companies || {})[0] || 'general';
        const freq = parseFrequencyPct(q?.companies?.[firstComp]?.frequency, 64);
        return {
          id: q?.id ?? entry.id,
          title: q?.title || `Problem #${entry.id}`,
          company: getCompanyDisplayName(firstComp),
          difficulty: q?.difficulty || 'Medium',
          frequency: freq,
          status: entry.status,
        };
      });
    }

    return questions.slice(0, 5).map((q) => {
      const firstComp = Object.keys(q.companies || {})[0] || 'google';
      const freq = parseFrequencyPct(q.companies?.[firstComp]?.frequency, 75);
      return {
        id: q.id,
        title: q.title,
        company: getCompanyDisplayName(firstComp),
        difficulty: q.difficulty,
        frequency: freq,
        status: store.progress[String(q.id)]?.status || 'todo',
      };
    });
  }, [store.progress, questions]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const firstName = (user.name || 'Engineer').split(' ')[0];

  return (
    <div className="max-w-[1320px] mx-auto px-5 sm:px-6 lg:px-8 py-7 space-y-6">
      {/* Greeting & Single Tactile Primary Action */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ec-ink-3">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </p>
          <h1 className="text-2xl sm:text-[32px] font-bold text-ec-ink tracking-[-0.03em] leading-tight">
            {greeting}, {firstName}.{' '}
            <span className="font-serif italic font-normal text-ec-ink-2 text-[1.08em]">
              Keep the streak sharp.
            </span>
          </h1>
        </div>
        <Button
          variant="tactile"
          size="md"
          onClick={() => {
            sounds.playClick();
            if (upNext) {
              onNavigateToProblem(upNext.id);
            } else {
              onNavigateToQuestions();
            }
          }}
        >
          <span>Start Daily Drill</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </header>

      {/* Single-Strip 4-KPI Bar (Zero Box Soup) */}
      <MetricStrip columns={4}>
        <MetricCard
          label="Solved"
          value={solvedCount}
          subtitle={`${solvedPct}% of ${totalQuestionsCount.toLocaleString()} questions`}
          icon={<CheckCircle2 className="w-4 h-4" />}
          onClick={onNavigateToQuestions}
        />
        <MetricCard
          label="Streak"
          value={`${currentStreak}d`}
          subtitle={`Best run: ${longestStreak} days`}
          icon={<Flame className="w-4 h-4 text-ec-accent" />}
          accentValue={currentStreak > 0}
        />
        <MetricCard
          label="Today"
          value={`${todaySolved} / ${targetGoal}`}
          subtitle={
            todaySolved >= targetGoal
              ? 'Daily target complete'
              : `${targetGoal - todaySolved} remaining today`
          }
          icon={<Target className="w-4 h-4" />}
        />
        <MetricCard
          label="Due Review"
          value={dueCount}
          subtitle="Spaced repetition queue"
          icon={<RotateCcw className="w-4 h-4" />}
          onClick={onNavigateToQuestions}
        />
      </MetricStrip>

      {/* Main 12-Col Asymmetric Workspace Grid (8 / 4) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left 8 Cols: Practice Activity + Recent Table */}
        <div className="xl:col-span-8 space-y-6 min-w-0">
          {/* Practice Activity Bar Chart */}
          <section className="rounded-ec-md bg-ec-panel p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[15px] font-bold text-ec-ink tracking-[-0.015em]">
                  Practice Activity
                </h2>
                <p className="text-xs text-ec-ink-3 font-mono font-tabular mt-0.5">
                  {periodSolved} solved in last {timeframe} days · Target {targetGoal}/day
                </p>
              </div>
              <SegmentedTabs
                layoutId="dash-activity-tf"
                value={timeframe}
                onChange={(v) => {
                  sounds.playClick();
                  setTimeframe(v);
                }}
                items={[
                  { value: '7', label: '7D' },
                  { value: '14', label: '14D' },
                  { value: '30', label: '30D' },
                ]}
              />
            </div>

            <div className="relative h-48 pt-4 pb-6">
              {/* Dashed daily target guide line */}
              <div
                className="absolute left-0 right-0 border-t border-dashed border-ec-hairline-strong pointer-events-none flex justify-end"
                style={{ bottom: `calc(24px + ${targetLinePct}% * 0.78)` }}
              >
                <span className="font-mono text-[10px] text-ec-ink-3 -translate-y-4 bg-ec-panel px-1">
                  goal {targetGoal}
                </span>
              </div>

              <div className="relative h-full flex items-end gap-1.5 sm:gap-2.5">
                {chartBars.map((bar) => (
                  <div
                    key={bar.key}
                    className="flex-1 h-full flex flex-col items-center justify-end group"
                    title={`${bar.key}: ${bar.count} solved`}
                  >
                    <div className="w-full h-full flex items-end justify-center">
                      <div
                        className={`w-full max-w-[34px] rounded-t-[2px] transition-all duration-300 ${
                          bar.isToday
                            ? 'bg-ec-accent'
                            : bar.count > 0
                            ? 'bg-ec-ink group-hover:bg-ec-ink-2'
                            : 'bg-ec-sunken'
                        }`}
                        style={{ height: `${bar.heightPct}%` }}
                      />
                    </div>
                    <span
                      className={`mt-2 font-mono text-[10px] font-tabular whitespace-nowrap ${
                        bar.isToday ? 'text-ec-accent font-semibold' : 'text-ec-ink-3'
                      } ${chartBars.length > 14 ? 'hidden sm:block text-[9px]' : ''}`}
                    >
                      {chartBars.length > 14 ? bar.day.split('/')[1] : bar.day}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Airy Hairline Recent Questions Table */}
          <section className="rounded-ec-md bg-ec-panel overflow-hidden">
            <div className="px-5 sm:px-6 py-4 flex items-center justify-between border-b border-ec-hairline">
              <div>
                <h2 className="text-[15px] font-bold text-ec-ink tracking-[-0.015em]">
                  {Object.keys(store.progress || {}).length > 0 ? 'Recent Activity' : 'Start Here'}
                </h2>
                <p className="text-xs text-ec-ink-3 mt-0.5">
                  {Object.keys(store.progress || {}).length > 0
                    ? 'Your latest tracked problems'
                    : 'High-frequency problems to kick off your streak'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  onNavigateToQuestions();
                }}
                className="font-mono text-[11px] uppercase tracking-[0.06em] text-ec-ink-2 hover:text-ec-accent inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[560px]">
                <thead>
                  <tr className="border-b border-ec-hairline font-mono text-[10px] uppercase tracking-[0.07em] text-ec-ink-3">
                    <th className="py-2.5 pl-6 pr-3 font-medium w-16">#</th>
                    <th className="py-2.5 px-3 font-medium">Problem</th>
                    <th className="py-2.5 px-3 font-medium">Company</th>
                    <th className="py-2.5 px-3 font-medium">Difficulty</th>
                    <th className="py-2.5 px-3 font-medium w-28">Freq</th>
                    <th className="py-2.5 pl-3 pr-6 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ec-hairline">
                  {recentRows.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => {
                        sounds.playClick();
                        onNavigateToProblem(row.id);
                      }}
                      className="h-12 hover:bg-ec-sunken/45 transition-colors cursor-pointer group"
                    >
                      <td className="pl-6 pr-3 font-mono text-xs text-ec-ink-3 font-tabular">
                        {String(row.id).padStart(4, '0')}
                      </td>
                      <td className="px-3 text-sm font-medium text-ec-ink group-hover:text-ec-accent transition-colors truncate max-w-[260px]">
                        {row.title}
                      </td>
                      <td className="px-3 text-xs text-ec-ink-2 whitespace-nowrap">
                        {row.company}
                      </td>
                      <td className="px-3 whitespace-nowrap">
                        <DifficultyBadge difficulty={row.difficulty} size="sm" />
                      </td>
                      <td className="px-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1 bg-ec-sunken rounded-[2px] overflow-hidden">
                            <div
                              className="h-full bg-ec-ink"
                              style={{ width: `${Math.min(100, row.frequency)}%` }}
                            />
                          </div>
                          <span className="font-mono text-[10px] text-ec-ink-3 font-tabular w-7 text-right">
                            {row.frequency}%
                          </span>
                        </div>
                      </td>
                      <td className="pl-3 pr-6 text-right whitespace-nowrap">
                        <StatusBadge status={row.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right 4 Cols: Tactile Charcoal Up Next Module + 11-Week Consistency Matrix */}
        <div className="xl:col-span-4 space-y-6">
          {/* Contrast Hardware Focus Module */}
          <section className="rounded-ec-md bg-ec-contrast text-ec-on-contrast p-6 space-y-5 border border-ec-contrast-border">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ec-accent font-semibold">
                {upNext?.label || 'UP NEXT'}
              </span>
              <span className="w-2 h-2 rounded-full bg-ec-accent animate-pulse-subtle" />
            </div>

            {upNext ? (
              <>
                <div className="space-y-2">
                  <p className="font-mono text-xs text-ec-contrast-muted font-tabular">
                    #{String(upNext.id).padStart(4, '0')} · {upNext.difficulty}
                  </p>
                  <h2 className="text-xl font-bold tracking-[-0.025em] leading-snug">
                    {upNext.title}
                  </h2>
                  <p className="text-xs text-ec-contrast-muted leading-relaxed">
                    {upNext.meta}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      onNavigateToProblem(upNext.id);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 h-9 px-4 rounded-ec bg-ec-accent text-ec-on-accent text-xs font-semibold hover:bg-ec-accent-hover transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Solve Now</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      onNavigateToQuestions();
                    }}
                    className="h-9 px-3 rounded-ec border border-ec-contrast-border text-xs text-ec-contrast-muted hover:text-ec-on-contrast transition-colors cursor-pointer"
                  >
                    Browse
                  </button>
                </div>
              </>
            ) : (
              <p className="text-xs text-ec-contrast-muted">
                Loading your personalized recommendation...
              </p>
            )}
          </section>

          {/* 11-Week Consistency Matrix */}
          <section className="rounded-ec-md bg-ec-panel p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-ec-ink tracking-[-0.015em]">
                Consistency
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-ec-ink-3">
                11 Weeks
              </span>
            </div>

            <div className="space-y-1.5">
              {/* Month markers */}
              <div className="grid grid-cols-11 gap-1 font-mono text-[10px] text-ec-ink-3 h-4">
                {Array.from({ length: 11 }).map((_, colIdx) => {
                  const found = monthLabels.find((m) => m.col === colIdx);
                  return (
                    <span key={colIdx} className="truncate">
                      {found ? found.label : ''}
                    </span>
                  );
                })}
              </div>

              {/* Matrix */}
              <div className="grid grid-cols-11 gap-1">
                {heatmapCols.map((col, cIdx) => (
                  <div key={cIdx} className="grid grid-rows-7 gap-1">
                    {col.map((cell) => (
                      <div
                        key={cell.key}
                        title={`${cell.dateStr}: ${cell.count} solved`}
                        className="aspect-square rounded-[2px] transition-transform duration-100 hover:scale-125"
                        style={{
                          backgroundColor: cell.isFuture ? 'transparent' : getHeatBg(cell.count),
                        }}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-ec-hairline text-[10px] font-mono text-ec-ink-3">
              <span>{currentStreak}d active streak</span>
              <span className="inline-flex items-center gap-1">
                <span>Less</span>
                {[0, 1, 2, 3, 5].map((lvl) => (
                  <span
                    key={lvl}
                    className="w-2.5 h-2.5 rounded-[2px]"
                    style={{ backgroundColor: getHeatBg(lvl) }}
                  />
                ))}
                <span>More</span>
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
