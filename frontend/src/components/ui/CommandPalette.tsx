import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  LayoutDashboard,
  Building2,
  FileText,
  SlidersHorizontal,
  Users,
  TrendingUp,
  Shield,
  Bookmark,
  Settings,
  Sun,
  Moon,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { Question, CompanyMeta } from '../../types';
import { useThemeAccent, ThemeMode } from '../../context/ThemeAccentContext';
import { sounds } from '../../utils/sound';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  questions?: Question[];
  companies?: Record<string, CompanyMeta>;
}

interface PaletteItem {
  id: string;
  group: 'Navigate' | 'Theme' | 'Companies' | 'Questions';
  label: string;
  meta?: string;
  icon: React.ReactNode;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  questions = [],
  companies = {},
}) => {
  const navigate = useNavigate();
  const { themeMode, setThemeMode } = useThemeAccent();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();

    const navRoutes: PaletteItem[] = [
      { id: 'nav-dash', group: 'Navigate', label: 'Dashboard', meta: '01', icon: <LayoutDashboard className="w-4 h-4" />, action: () => navigate('/dashboard') },
      { id: 'nav-cos', group: 'Navigate', label: 'Companies', meta: '02', icon: <Building2 className="w-4 h-4" />, action: () => navigate('/companies') },
      { id: 'nav-qs', group: 'Navigate', label: 'Questions', meta: '03', icon: <FileText className="w-4 h-4" />, action: () => navigate('/questions') },
      { id: 'nav-prac', group: 'Navigate', label: 'Practice Tracks', meta: '04', icon: <SlidersHorizontal className="w-4 h-4" />, action: () => navigate('/practice') },
      { id: 'nav-mock', group: 'Navigate', label: 'Mock Interview', meta: '05', icon: <Users className="w-4 h-4" />, action: () => navigate('/mock-interview') },
      { id: 'nav-prog', group: 'Navigate', label: 'Progress', meta: '06', icon: <TrendingUp className="w-4 h-4" />, action: () => navigate('/progress') },
      { id: 'nav-comm', group: 'Navigate', label: 'Community', meta: '07', icon: <Shield className="w-4 h-4" />, action: () => navigate('/community') },
      { id: 'nav-bm', group: 'Navigate', label: 'Bookmarks & Notes', meta: '08', icon: <Bookmark className="w-4 h-4" />, action: () => navigate('/bookmarks') },
      { id: 'nav-set', group: 'Navigate', label: 'Settings', meta: '09', icon: <Settings className="w-4 h-4" />, action: () => navigate('/settings') },
    ];

    const themeChoices: { mode: ThemeMode; label: string; icon: React.ReactNode }[] = [
      { mode: 'stone', label: 'Switch to Warm Stone (Light)', icon: <Sun className="w-4 h-4" /> },
      { mode: 'taupe', label: 'Switch to Warm Taupe (Mid)', icon: <Layers className="w-4 h-4" /> },
      { mode: 'dark', label: 'Switch to Anodized Charcoal (Dark)', icon: <Moon className="w-4 h-4" /> },
    ];

    const themeItems: PaletteItem[] = themeChoices.map((t) => ({
      id: `theme-${t.mode}`,
      group: 'Theme',
      label: t.label,
      meta: themeMode === t.mode ? 'Active' : undefined,
      icon: t.icon,
      action: () => setThemeMode(t.mode),
    }));

    const filteredNav = q ? navRoutes.filter((i) => i.label.toLowerCase().includes(q)) : navRoutes;
    const filteredTheme = q ? themeItems.filter((i) => i.label.toLowerCase().includes(q) || 'theme dark light stone taupe'.includes(q)) : themeItems;

    const companyItems: PaletteItem[] = q
      ? Object.entries(companies)
          .filter(([slug, meta]) => slug.includes(q) || (meta?.name || '').toLowerCase().includes(q))
          .slice(0, 5)
          .map(([slug, meta]) => ({
            id: `co-${slug}`,
            group: 'Companies',
            label: meta?.name || slug,
            meta: 'Company',
            icon: <Building2 className="w-4 h-4" />,
            action: () => navigate(`/questions?company=${encodeURIComponent(slug.toLowerCase())}`),
          }))
      : [];

    const questionItems: PaletteItem[] = q
      ? questions
          .filter((item) => item.title.toLowerCase().includes(q) || String(item.id) === q)
          .slice(0, 6)
          .map((item) => ({
            id: `q-${item.id}`,
            group: 'Questions',
            label: `#${item.id} ${item.title}`,
            meta: item.difficulty,
            icon: <FileText className="w-4 h-4" />,
            action: () => navigate(`/problem/${item.id}`),
          }))
      : [];

    return [...filteredNav, ...questionItems, ...companyItems, ...filteredTheme];
  }, [query, questions, companies, navigate, setThemeMode, themeMode]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => (items.length ? (i + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[activeIndex]) {
        e.preventDefault();
        sounds.playClick();
        items[activeIndex].action();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, items, activeIndex, onClose]);

  const groups = useMemo(() => {
    const map = new Map<string, { item: PaletteItem; index: number }[]>();
    items.forEach((item, index) => {
      const list = map.get(item.group) || [];
      list.push({ item, index });
      map.set(item.group, list);
    });
    return Array.from(map.entries());
  }, [items]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[120] flex items-start justify-center pt-[12vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="fixed inset-0 bg-[#0C0B0A]/65"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.985 }}
            transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
            className="relative z-10 w-full max-w-xl rounded-ec-md bg-ec-panel border border-ec-hairline-strong overflow-hidden"
            style={{ boxShadow: '6px 6px 0px var(--ec-shadow-ink)' }}
            role="dialog"
            aria-label="Command Palette"
          >
            <div className="flex items-center gap-3 px-4 h-12 border-b border-ec-hairline bg-ec-panel">
              <Search className="w-4 h-4 text-ec-ink-3 shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a question, company, page, or theme..."
                className="flex-1 bg-transparent text-sm text-ec-ink placeholder:text-ec-ink-3 outline-none font-sans"
              />
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded-[3px] bg-ec-sunken text-ec-ink-2">
                ESC
              </kbd>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2" data-lenis-prevent>
              {groups.length === 0 ? (
                <div className="py-10 text-center text-sm text-ec-ink-3 font-sans">
                  No matches for &ldquo;{query}&rdquo;
                </div>
              ) : (
                groups.map(([groupName, entries]) => (
                  <div key={groupName} className="mb-2 last:mb-0">
                    <p className="px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.09em] text-ec-ink-3">
                      {groupName}
                    </p>
                    {entries.map(({ item, index }) => {
                      const active = index === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(index)}
                          onClick={() => {
                            sounds.playClick();
                            item.action();
                            onClose();
                          }}
                          className={`w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-ec text-left text-[13px] font-sans transition-colors cursor-pointer ${
                            active
                              ? 'bg-ec-contrast text-ec-on-contrast'
                              : 'text-ec-ink hover:bg-ec-sunken/70'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span className={active ? 'text-ec-accent' : 'text-ec-ink-3'}>
                              {item.icon}
                            </span>
                            <span className="truncate font-medium">{item.label}</span>
                          </span>
                          <span className="flex items-center gap-2 shrink-0">
                            {item.meta && (
                              <span
                                className={`font-mono text-[11px] font-tabular ${
                                  active ? 'text-ec-contrast-muted' : 'text-ec-ink-3'
                                }`}
                              >
                                {item.meta}
                              </span>
                            )}
                            {active && <ArrowRight className="w-3.5 h-3.5 text-ec-accent" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="px-4 py-2 border-t border-ec-hairline bg-ec-rail flex items-center justify-between text-[11px] font-mono text-ec-ink-3">
              <span>↑↓ navigate · ↵ open</span>
              <span>EdgeCase Index · 659 cos · 3,399 Q</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
