import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Star,
  RotateCcw,
  FileText,
  Clock,
  ArrowRight,
  Sparkles,
  Search,
  ExternalLink,
  Code2,
  CheckCircle2,
  Filter,
  Download,
  BookOpen,
  Edit3,
  Save,
  Check,
  Zap,
  Trash2
} from 'lucide-react';
import { Question, UserStoreState, ProblemStatus, Difficulty, UserProgressItem } from '../types';
import { sounds } from '../utils/sound';
import { DifficultyBadge } from './ui/DifficultyBadge';
import GlideSelect, { GlideSelectOption } from './ui/GlideSelect';

interface BookmarksPageProps {
  questions: Question[];
  store: UserStoreState;
  onNavigateToProblem: (id: number | string) => void;
  onToggleFavorite: (id: number | string) => void;
  onUpdateStatus: (id: number | string, status: ProblemStatus) => void;
  onSaveProgressPatch?: (id: number | string, patch: Partial<UserProgressItem>) => void;
  onOpenReviewDrill?: () => void;
}

export const BookmarksPage: React.FC<BookmarksPageProps> = ({
  questions,
  store,
  onNavigateToProblem,
  onToggleFavorite,
  onUpdateStatus,
  onSaveProgressPatch,
  onOpenReviewDrill,
}) => {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'due' | 'solved' | 'todo'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | Difficulty>('all');
  const [expandedNotesId, setExpandedNotesId] = useState<string | number | null>(null);
  const [noteDraft, setNoteDraft] = useState<string>('');
  const [justSavedNoteId, setJustSavedNoteId] = useState<string | number | null>(null);

  // All bookmarked / starred questions
  const bookmarkedQuestions = useMemo(() => {
    return questions.filter((q) => {
      return !!store.progress[String(q.id)]?.isFavorite;
    });
  }, [questions, store.progress]);

  // Questions due for review
  const reviewQuestions = useMemo(() => {
    return questions.filter((q) => {
      const p = store.progress[String(q.id)];
      return p?.status === 'review';
    });
  }, [questions, store.progress]);

  // Solved from saved count
  const solvedFromSavedCount = useMemo(() => {
    return bookmarkedQuestions.filter((q) => {
      const p = store.progress[String(q.id)];
      return p?.status === 'solved' || p?.status === 'mastered';
    }).length;
  }, [bookmarkedQuestions, store.progress]);

  // Retention index based on user recall accuracy
  const retentionIndex = useMemo(() => {
    let mastered = 0;
    let solved = 0;
    let review = 0;

    Object.values(store.progress).forEach((p) => {
      if (p.status === 'mastered') mastered++;
      else if (p.status === 'solved') solved++;
      else if (p.status === 'review') review++;
    });

    const totalEvaluated = mastered + solved + review;
    if (totalEvaluated === 0) return { pct: '--', label: 'No review data yet' };

    const score = Math.round(((mastered + solved) / totalEvaluated) * 100);
    return { pct: `${score}%`, label: 'Recall accuracy' };
  }, [store.progress]);

  // Filtered bookmarked questions based on search query, filter tabs, and difficulty
  const filteredQuestions = useMemo(() => {
    return bookmarkedQuestions.filter((q) => {
      const p = store.progress[String(q.id)];
      const status = p?.status || 'todo';

      // 1. Text search
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = q.title.toLowerCase().includes(query);
        const matchesId = String(q.id) === query.trim();
        const matchesTopic = q.topics.some((t) => t.toLowerCase().includes(query));
        const matchesNotes = p?.notes?.toLowerCase().includes(query);
        if (!matchesTitle && !matchesId && !matchesTopic && !matchesNotes) return false;
      }

      // 2. Status filter tab
      if (activeFilter === 'due' && status !== 'review') return false;
      if (activeFilter === 'solved' && status !== 'solved' && status !== 'mastered') return false;
      if (activeFilter === 'todo' && status !== 'todo' && status !== 'in-progress') return false;

      // 3. Difficulty filter
      if (selectedDifficulty !== 'all' && q.difficulty !== selectedDifficulty) return false;

      return true;
    });
  }, [bookmarkedQuestions, store.progress, searchQuery, activeFilter, selectedDifficulty]);

  const rowStatusOptions: GlideSelectOption[] = useMemo(() => [
    {
      value: 'todo',
      label: (
        <span className="flex items-center gap-1.5 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 shrink-0" />
          <span>Todo</span>
        </span>
      ),
      searchText: 'Todo',
    },
    {
      value: 'in-progress',
      label: (
        <span className="flex items-center gap-1.5 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
          <span>In Progress</span>
        </span>
      ),
      searchText: 'In Progress',
    },
    {
      value: 'solved',
      label: (
        <span className="flex items-center gap-1.5 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-ec-easy shrink-0" />
          <span>Solved</span>
        </span>
      ),
      searchText: 'Solved',
    },
    {
      value: 'review',
      label: (
        <span className="flex items-center gap-1.5 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-ec-accent shrink-0" />
          <span>Review</span>
        </span>
      ),
      searchText: 'Review',
    },
    {
      value: 'mastered',
      label: (
        <span className="flex items-center gap-1.5 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-ec-ink shrink-0" />
          <span>Mastered</span>
        </span>
      ),
      searchText: 'Mastered',
    },
  ], []);

  const getRowStatusTheme = (st: ProblemStatus) => {
    switch (st) {
      case 'solved':
        return {
          accentColor: 'var(--ec-easy)',
          textColor: 'var(--ec-easy)',
          surfaceColor: 'var(--ec-easy-bg)',
          highlightColor: 'var(--ec-sunken)',
        };
      case 'mastered':
        return {
          accentColor: 'var(--ec-easy)',
          textColor: 'var(--ec-ink)',
          surfaceColor: 'var(--ec-sunken)',
          highlightColor: 'var(--ec-panel)',
        };
      case 'in-progress':
        return {
          accentColor: 'var(--ec-medium)',
          textColor: 'var(--ec-medium)',
          surfaceColor: 'var(--ec-medium-bg)',
          highlightColor: 'var(--ec-sunken)',
        };
      case 'review':
        return {
          accentColor: 'var(--ec-accent)',
          textColor: 'var(--ec-accent)',
          surfaceColor: 'var(--ec-accent-soft)',
          highlightColor: 'var(--ec-sunken)',
        };
      default:
        return {
          accentColor: 'var(--ec-ink-2)',
          textColor: 'var(--ec-ink-2)',
          surfaceColor: 'var(--ec-sunken)',
          highlightColor: 'var(--ec-panel)',
        };
    }
  };

  const handleToggleNotes = (q: Question) => {
    sounds.playClick();
    if (expandedNotesId === q.id) {
      setExpandedNotesId(null);
    } else {
      setExpandedNotesId(q.id);
      setNoteDraft(store.progress[String(q.id)]?.notes || '');
    }
  };

  const handleSaveNotes = (qId: number | string) => {
    sounds.playSuccess();
    if (onSaveProgressPatch) {
      onSaveProgressPatch(qId, { notes: noteDraft });
    }
    setJustSavedNoteId(qId);
    setTimeout(() => {
      setJustSavedNoteId(null);
    }, 2000);
  };

  const handleExport = (format: 'markdown' | 'csv') => {
    sounds.playSuccess();
    if (format === 'markdown') {
      let md = '# Starred LeetCode Problems\n\n';
      md += '| ID | Title | Difficulty | Status | Notes | LeetCode Link |\n';
      md += '| --- | --- | --- | --- | --- | --- |\n';
      bookmarkedQuestions.forEach((q) => {
        const p = store.progress[String(q.id)];
        const cleanNote = (p?.notes || '').replace(/[\r\n]+/g, ' ').replace(/\|/g, '\\|');
        md += `| ${q.id} | ${q.title} | ${q.difficulty} | ${p?.status || 'todo'} | ${cleanNote} | [View](${q.url}) |\n`;
      });

      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `leetcode-bookmarks-${new Date().toISOString().slice(0, 10)}.md`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      let csv = 'ID,Title,Difficulty,Status,Topics,Notes,URL\n';
      bookmarkedQuestions.forEach((q) => {
        const p = store.progress[String(q.id)];
        const topicsStr = `"${q.topics.join(';')}"`;
        const notesStr = `"${(p?.notes || '').replace(/"/g, '""')}"`;
        csv += `${q.id},"${q.title}",${q.difficulty},${p?.status || 'todo'},${topicsStr},${notesStr},"${q.url}"\n`;
      });

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `leetcode-bookmarks-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto text-ec-ink font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-ec-hairline pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-ec-sunken/50 border border-ec-hairline text-[11px] font-medium text-textSecondary tracking-wider uppercase">
            <Sparkles className="w-3 h-3 text-primary" />
            <span>Saved & Revision</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ec-ink tracking-tight mt-1 font-sans">
            Bookmarks & Review Queue
          </h1>
          <p className="text-xs sm:text-sm text-textSecondary mt-1 max-w-2xl">
            Quick access to starred questions, spaced repetition revision reminders, and in-place study notes.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap xl:flex-nowrap shrink-0">
          {reviewQuestions.length > 0 && onOpenReviewDrill && (
            <button
              onClick={() => {
                sounds.playClick();
                onOpenReviewDrill();
              }}
              className="h-9 px-3.5 rounded-ec bg-ec-accent-soft text-ec-accent border border-ec-accent/35 font-semibold text-xs flex items-center gap-1.5 transition-colors hover:bg-ec-accent/20 cursor-pointer font-sans whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Review ({reviewQuestions.length} Due)</span>
            </button>
          )}

          {bookmarkedQuestions.length > 0 && (
            <>
              <button
                onClick={() => handleExport('markdown')}
                className="h-9 px-3 rounded-ec bg-ec-panel hover:bg-ec-sunken border border-ec-hairline text-xs font-medium text-ec-ink-2 hover:text-ec-ink transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                title="Export as Markdown"
              >
                <Download className="w-3.5 h-3.5" />
                <span>MD</span>
              </button>
              <button
                onClick={() => handleExport('csv')}
                className="h-9 px-3 rounded-ec bg-ec-panel hover:bg-ec-sunken border border-ec-hairline text-xs font-medium text-ec-ink-2 hover:text-ec-ink transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                title="Export as CSV"
              >
                <Download className="w-3.5 h-3.5" />
                <span>CSV</span>
              </button>
            </>
          )}

          <button
            onClick={() => navigate('/questions')}
            className="h-9 px-4 rounded-ec bg-ec-accent hover:bg-ec-accent-hover text-ec-on-accent font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer font-sans whitespace-nowrap shrink-0"
          >
            <span>Find Problems</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Row 1: KPI Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-ec-panel border border-ec-hairline">
          <p className="text-xs text-textMuted uppercase font-medium">Starred Questions</p>
          <p className="text-2xl font-bold text-primary font-mono mt-1">
            {bookmarkedQuestions.length}
          </p>
          <p className="text-xs text-textSecondary mt-0.5">Saved for deep practice</p>
        </div>
        <div className="p-5 rounded-2xl bg-ec-panel border border-ec-hairline">
          <p className="text-xs text-textMuted uppercase font-medium">Due for Review</p>
          <p className="text-2xl font-bold text-ec-accent font-mono mt-1">
            {reviewQuestions.length}
          </p>
          <p className="text-xs text-textSecondary mt-0.5">Spaced repetition queue</p>
        </div>
        <div className="p-5 rounded-2xl bg-ec-panel border border-ec-hairline">
          <p className="text-xs text-textMuted uppercase font-medium">Solved from Saved</p>
          <p className="text-2xl font-bold text-ec-easy font-mono mt-1">
            {solvedFromSavedCount}
          </p>
          <p className="text-xs text-textSecondary mt-0.5">Successfully closed</p>
        </div>
        <div className="p-5 rounded-2xl bg-ec-panel border border-ec-hairline">
          <p className="text-xs text-textMuted uppercase font-medium">Retention Index</p>
          <p className="text-2xl font-bold text-ec-ink font-mono mt-1">{retentionIndex.pct}</p>
          <p className="text-xs text-textSecondary mt-0.5">{retentionIndex.label}</p>
        </div>
      </div>

      {/* Row 2: Filter & Search Bar */}
      <div className="bg-ec-panel border border-ec-hairline rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved problems, topics, notes..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-ec-panel border border-ec-hairline text-xs text-ec-ink placeholder-textMuted focus:outline-none focus:border-primary/50 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-textMuted hover:text-ec-ink"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Status Tabs */}
          <div className="flex items-center bg-ec-panel p-1 rounded-xl border border-ec-hairline text-xs">
            {[
              { id: 'all', label: 'All' },
              { id: 'due', label: 'Due for Review' },
              { id: 'solved', label: 'Solved' },
              { id: 'todo', label: 'Todo / Progress' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  sounds.playClick();
                  setActiveFilter(tab.id as any);
                }}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                  activeFilter === tab.id
                    ? 'bg-primary text-ec-on-accent shadow-sm'
                    : 'text-textSecondary hover:text-ec-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Difficulty Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            {(['all', 'Easy', 'Medium', 'Hard'] as const).map((diff) => (
              <button
                key={diff}
                onClick={() => {
                  sounds.playClick();
                  setSelectedDifficulty(diff);
                }}
                className={`px-2.5 py-1 rounded-lg border transition-all cursor-pointer font-medium ${
                  selectedDifficulty === diff
                    ? 'bg-white/[0.1] border-ec-hairline text-ec-ink'
                    : 'bg-ec-sunken/50 border-ec-hairline text-textMuted hover:text-ec-ink'
                }`}
              >
                {diff === 'all' ? 'All Diff' : diff}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Bookmarked Questions Table */}
      <div className="bg-ec-panel border border-ec-hairline rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-ec-hairline pb-3">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-primary fill-primary" />
            <h2 className="text-base font-semibold text-ec-ink">Saved Problems</h2>
          </div>
          <span className="text-xs text-textMuted font-mono">
            {filteredQuestions.length} of {bookmarkedQuestions.length} Problems
          </span>
        </div>

        {bookmarkedQuestions.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-ec-sunken/50 border border-ec-hairline flex items-center justify-center mx-auto text-textMuted">
              <Star className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-ec-ink">No Starred Questions Yet</h3>
            <p className="text-xs text-textSecondary max-w-sm mx-auto leading-relaxed">
              Click the bookmark star on any problem in the Questions Explorer or Problem Workspace to organize it here.
            </p>
            <div className="pt-2">
              <button
                onClick={() => navigate('/questions')}
                className="px-4 py-2 rounded-xl bg-primary text-ec-on-accent font-semibold text-xs hover:bg-ec-accent transition-colors cursor-pointer font-sans"
              >
                Browse All Questions
              </button>
            </div>
          </div>
        ) : filteredQuestions.length === 0 ? (
          <div className="text-center py-12 space-y-2">
            <p className="text-sm font-semibold text-ec-ink">No questions match your current filters</p>
            <p className="text-xs text-textSecondary">Try clearing your search query or reset status/difficulty filters.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveFilter('all');
                setSelectedDifficulty('all');
              }}
              className="mt-2 px-3 py-1.5 rounded-lg bg-ec-sunken/50 hover:bg-ec-sunken text-xs text-ec-ink-2 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto lg:overflow-visible min-h-[380px] pb-16">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="text-[11px] text-textMuted uppercase tracking-wider border-b border-ec-hairline">
                  <th className="py-3 px-3 w-12 font-mono">#</th>
                  <th className="py-3 px-3 font-medium">Question Title</th>
                  <th className="py-3 px-3 font-medium">Difficulty</th>
                  <th className="py-3 px-3 font-medium">Topics</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 px-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ec-hairline">
                {filteredQuestions.map((q) => {
                  const p = store.progress[String(q.id)];
                  const status = (p?.status || 'todo') as ProblemStatus;
                  const statusTheme = getRowStatusTheme(status);
                  const isNotesOpen = expandedNotesId === q.id;
                  const hasNotes = !!p?.notes && p.notes.trim().length > 0;

                  return (
                    <React.Fragment key={q.id}>
                      <tr className="hover:bg-ec-sunken/50 transition-colors group">
                        <td className="py-3.5 px-3 font-mono text-textMuted text-xs">#{q.id}</td>
                        <td className="py-3.5 px-3">
                          <button
                            onClick={() => {
                              sounds.playClick();
                              onNavigateToProblem(q.id);
                            }}
                            className="font-medium text-ec-ink hover:text-primary transition-colors text-left flex items-center gap-1.5"
                          >
                            <span>{q.title}</span>
                            <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-textMuted" />
                          </button>
                        </td>
                        <td className="py-3.5 px-3">
                          <DifficultyBadge difficulty={q.difficulty} />
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-1 flex-wrap">
                            {q.topics.slice(0, 2).map((t) => (
                              <span
                                key={t}
                                className="px-2 py-0.5 rounded text-[11px] bg-ec-sunken/50 text-textSecondary border border-ec-hairline"
                              >
                                {t}
                              </span>
                            ))}
                            {q.topics.length > 2 && (
                              <span className="text-[10px] text-textMuted font-mono">
                                +{q.topics.length - 2}
                              </span>
                            )}
                          </div>
                        </td>
                        <td
                          className="py-3.5 px-3 relative z-0 has-[[aria-expanded=true]]:z-30"
                          onClick={(e) => e.stopPropagation()}
                          onPointerDown={(e) => e.stopPropagation()}
                        >
                          <GlideSelect
                            options={rowStatusOptions}
                            value={status}
                            onChange={(val) => {
                              sounds.playClick();
                              onUpdateStatus(q.id, val as ProblemStatus);
                            }}
                            showTags={false}
                            size="sm"
                            menuWidth={136}
                            radius={8}
                            accentColor={statusTheme.accentColor}
                            surfaceColor={statusTheme.surfaceColor}
                            highlightColor={statusTheme.highlightColor}
                            textColor={statusTheme.textColor}
                            placement="bottom"
                            className="shrink-0"
                            ariaLabel={`Status for ${q.title}`}
                          />
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* In-place Notes Button */}
                            <button
                              onClick={() => handleToggleNotes(q)}
                              className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                                isNotesOpen
                                  ? 'bg-primary/20 border-primary/40 text-primary'
                                  : hasNotes
                                  ? 'bg-ec-sunken/50 border-ec-hairline text-ec-medium hover:text-ec-ink'
                                  : 'border-transparent text-textMuted hover:text-ec-ink hover:bg-ec-sunken/50'
                              }`}
                              title={hasNotes ? 'View/Edit Notes' : 'Add Notes'}
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </button>

                            {/* Unbookmark Button */}
                            <button
                              onClick={() => {
                                sounds.playClick();
                                onToggleFavorite(q.id);
                              }}
                              className="p-1.5 rounded-lg hover:bg-ec-sunken/50 text-primary transition-colors cursor-pointer"
                              title="Remove bookmark"
                            >
                              <Bookmark className="w-4 h-4 fill-primary" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expandable In-Place Notes Drawer */}
                      {isNotesOpen && (
                        <tr className="bg-ec-panel border-b border-ec-hairline">
                          <td colSpan={6} className="p-4 sm:p-5">
                            <div className="space-y-3 max-w-3xl">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <Edit3 className="w-4 h-4 text-primary" />
                                  <span className="text-xs font-semibold text-ec-ink">
                                    Study Notes • {q.title}
                                  </span>
                                </div>
                                {p?.lastSolvedAt && (
                                  <span className="text-[11px] text-textMuted font-mono">
                                    Last solved: {new Date(p.lastSolvedAt).toLocaleDateString()}
                                  </span>
                                )}
                              </div>

                              <textarea
                                rows={4}
                                value={noteDraft}
                                onChange={(e) => setNoteDraft(e.target.value)}
                                placeholder="Jot down time/space complexity notes, tricky edge cases, or optimal intuition..."
                                className="w-full p-3 rounded-xl bg-ec-panel border border-ec-hairline text-xs text-ec-ink placeholder-textMuted focus:outline-none focus:border-primary/50 resize-y"
                              />

                              <div className="flex items-center justify-between">
                                <span className="text-[11px] text-textSecondary">
                                  Notes automatically sync to your cloud account.
                                </span>
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => setExpandedNotesId(null)}
                                    className="px-3 py-1.5 rounded-lg bg-ec-sunken/50 hover:bg-ec-sunken text-xs text-ec-ink-2 hover:text-ec-ink transition-colors cursor-pointer"
                                  >
                                    Close
                                  </button>
                                  <button
                                    onClick={() => handleSaveNotes(q.id)}
                                    className="px-3.5 py-1.5 rounded-lg bg-primary hover:bg-ec-accent text-ec-on-accent text-xs font-semibold shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
                                  >
                                    {justSavedNoteId === q.id ? (
                                      <>
                                        <Check className="w-3.5 h-3.5" />
                                        <span>Saved!</span>
                                      </>
                                    ) : (
                                      <>
                                        <Save className="w-3.5 h-3.5" />
                                        <span>Save Notes</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookmarksPage;
