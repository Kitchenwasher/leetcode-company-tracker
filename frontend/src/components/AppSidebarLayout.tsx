import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Building2,
  FileText,
  SlidersHorizontal,
  Users,
  TrendingUp,
  Shield,
  Bookmark,
  Settings,
  Menu,
  X,
  Search,
  Sun,
  Moon,
  Flame,
  ChevronDown,
  LogOut,
  ArrowUpRight,
} from 'lucide-react';
import { UserStoreState, Question, CompanyMeta } from '../types';
import { sounds } from '../utils/sound';
import { useAuth } from '../context/AuthContext';
import { useThemeAccent } from '../context/ThemeAccentContext';
import { calculateStreaks, getTodayKey } from '../services/storage';
import { ErrorBoundary } from './ErrorBoundary';
import { BrandMark } from './ui/BrandMark';
import { CommandPalette } from './ui/CommandPalette';

interface AppSidebarLayoutProps {
  children?: React.ReactNode;
  store: UserStoreState;
  questions?: Question[];
  companies?: Record<string, CompanyMeta>;
  onOpenMockModal: () => void;
  onOpenAnalyticsModal: () => void;
  onOpenPlanner: () => void;
  onOpenFlashcards: () => void;
  onOpenLeetCodeSync: () => void;
  hideTopBar?: boolean;
}

const ROUTE_TITLES: { match: (p: string) => boolean; label: string }[] = [
  { match: (p) => p === '/dashboard' || p === '/overview', label: 'Dashboard' },
  { match: (p) => p === '/companies', label: 'Companies' },
  { match: (p) => p.startsWith('/questions') || p.startsWith('/company'), label: 'Questions' },
  { match: (p) => p === '/practice', label: 'Practice' },
  { match: (p) => p === '/mock-interview', label: 'Mock Interview' },
  { match: (p) => p === '/progress', label: 'Progress' },
  { match: (p) => p === '/community', label: 'Community' },
  { match: (p) => p === '/bookmarks', label: 'Bookmarks' },
  { match: (p) => p === '/settings', label: 'Settings' },
];

export const AppSidebarLayout: React.FC<AppSidebarLayoutProps> = ({
  children,
  store,
  questions = [],
  companies = {},
  onOpenPlanner,
  onOpenFlashcards,
  onOpenLeetCodeSync,
  hideTopBar = false,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, isPro, logout, setShowAuthModal, setShowSubscriptionModal } = useAuth();
  const { themeMode, toggleThemeMode } = useThemeAccent();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close user dropdown when clicking anywhere outside
  useEffect(() => {
    if (!showUserDropdown) return;
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [showUserDropdown]);

  // Close menus & reset scroll cleanly on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setShowUserDropdown(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        sounds.playClick();
        setCommandOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setShowUserDropdown(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const { currentStreak } = useMemo(
    () => calculateStreaks(store.activityLog || {}),
    [store.activityLog]
  );
  const todaySolved = (store.activityLog || {})[getTodayKey()] || 0;
  const dailyGoal = user.dailyTarget || store.dailyGoal || 5;
  const dailyPct = Math.min(100, Math.round((todaySolved / Math.max(1, dailyGoal)) * 100));

  const currentPageTitle =
    ROUTE_TITLES.find((r) => r.match(location.pathname))?.label || 'Workspace';

  const navItems = [
    { index: '01', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', isActive: location.pathname === '/dashboard' || location.pathname === '/overview' },
    { index: '02', label: 'Companies', icon: Building2, path: '/companies', isActive: location.pathname === '/companies' },
    { index: '03', label: 'Questions', icon: FileText, path: '/questions', isActive: location.pathname === '/questions' || location.pathname.startsWith('/company') || location.pathname.startsWith('/dashboard/company') },
    { index: '04', label: 'Practice', icon: SlidersHorizontal, path: '/practice', isActive: location.pathname === '/practice' },
    { index: '05', label: 'Mock Interview', icon: Users, path: '/mock-interview', isActive: location.pathname === '/mock-interview' },
    { index: '06', label: 'Progress', icon: TrendingUp, path: '/progress', isActive: location.pathname === '/progress' },
    { index: '07', label: 'Community', icon: Shield, path: '/community', isActive: location.pathname === '/community' },
    { index: '08', label: 'Bookmarks', icon: Bookmark, path: '/bookmarks', isActive: location.pathname === '/bookmarks' },
    { index: '09', label: 'Settings', icon: Settings, path: '/settings', isActive: location.pathname === '/settings' },
  ];

  const userInitials = user.name ? user.name.slice(0, 2).toUpperCase() : 'EC';

  return (
    <div className="min-h-screen bg-ec-canvas text-ec-ink flex flex-col font-sans overflow-x-hidden transition-colors duration-150">
      {/* Persistent Left Rail (Desktop) & Drawer (Mobile) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0C0B0A]/60 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 lg:z-30 w-60 lg:w-[232px] bg-ec-rail border-r border-ec-hairline flex flex-col justify-between transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Rail Brand Header */}
        <div className="h-14 px-5 flex items-center justify-between border-b border-ec-hairline shrink-0">
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              navigate('/dashboard');
            }}
            className="cursor-pointer flex items-center"
            aria-label="EdgeCase Dashboard"
          >
            <BrandMark showBadge />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-ec text-ec-ink-2 hover:text-ec-ink hover:bg-ec-sunken cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Numbered 01..09 Editorial Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5" aria-label="Primary">
          <p className="px-2.5 pb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ec-ink-3">
            Index
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setMobileMenuOpen(false);
                  navigate(item.path);
                }}
                className={`relative w-full flex items-center gap-2.5 px-2.5 py-2 rounded-ec text-[13px] transition-colors cursor-pointer text-left group ${
                  item.isActive
                    ? 'text-ec-ink font-semibold'
                    : 'text-ec-ink-2 hover:text-ec-ink hover:bg-ec-sunken/55 font-medium'
                }`}
              >
                {item.isActive && (
                  <>
                    <motion.span
                      layoutId="ec-sidebar-active-bg"
                      className="absolute inset-0 rounded-ec bg-ec-panel"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    />
                    <motion.span
                      layoutId="ec-sidebar-active-tick"
                      className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-r-[2px] bg-ec-accent"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    />
                  </>
                )}
                <span className="relative z-10 flex items-center gap-2.5 w-full">
                  <span
                    className={`font-mono text-[10px] font-tabular w-4 shrink-0 ${
                      item.isActive ? 'text-ec-accent font-semibold' : 'text-ec-ink-3'
                    }`}
                  >
                    {item.index}
                  </span>
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      item.isActive ? 'text-ec-ink' : 'text-ec-ink-3 group-hover:text-ec-ink-2'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
              </button>
            );
          })}
        </nav>

        {/* Minimal Daily Goal & Plan Footer */}
        <div className="p-3 border-t border-ec-hairline shrink-0 space-y-2.5">
          <div className="rounded-ec bg-ec-panel px-3 py-2.5 space-y-2">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.06em]">
              <span className="text-ec-ink-3">Daily Target</span>
              <span className="text-ec-ink font-semibold font-tabular">
                {todaySolved} / {dailyGoal}
              </span>
            </div>
            <div className="w-full h-1 bg-ec-sunken rounded-[2px] overflow-hidden">
              <div
                className="h-full bg-ec-accent transition-all duration-300"
                style={{ width: `${dailyPct}%` }}
              />
            </div>
            <div className="flex items-center gap-1.5 pt-1 text-[10px] text-ec-ink-3 font-sans flex-wrap">
              <a href="/about" className="hover:text-ec-accent transition-colors">About</a>
              <span>·</span>
              <a href="/privacy" className="hover:text-ec-accent transition-colors">Privacy</a>
              <span>·</span>
              <a href="/terms" className="hover:text-ec-accent transition-colors">Terms</a>
              <span>·</span>
              <a href="/contact" className="hover:text-ec-accent transition-colors">Contact</a>
            </div>
          </div>

          <div className="flex items-center justify-between px-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-ec-ink-3">
              {isPro ? 'EdgeCase Pro' : 'Free Plan'}
            </span>
            {!isPro && (
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setShowSubscriptionModal(true);
                }}
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.05em] text-ec-accent hover:underline inline-flex items-center gap-0.5 cursor-pointer"
              >
                <span>Upgrade</span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col lg:pl-[232px] min-w-0 min-h-screen">
        {/* Top Command Bar (56px, single hairline) */}
        {!hideTopBar && (
          <header className="sticky top-0 z-20 h-14 bg-ec-canvas/95 border-b border-ec-hairline px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0">
            {/* Left: Mobile Trigger + Breadcrumb */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setMobileMenuOpen(true);
                }}
                className="lg:hidden p-1.5 rounded-ec text-ec-ink-2 hover:text-ec-ink hover:bg-ec-sunken cursor-pointer"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 text-sm min-w-0">
                <span className="font-mono text-[11px] text-ec-ink-3 hidden sm:inline">
                  EdgeCase
                </span>
                <span className="font-mono text-[11px] text-ec-hairline-strong hidden sm:inline">
                  /
                </span>
                <span className="font-sans font-semibold text-ec-ink truncate">
                  {currentPageTitle}
                </span>
              </div>
            </div>

            {/* Center: Raycast-style ⌘K Quick Jump Trigger */}
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setCommandOpen(true);
              }}
              className="hidden md:flex items-center justify-between gap-3 w-full max-w-sm h-8 px-3 rounded-ec bg-ec-sunken text-ec-ink-2 hover:text-ec-ink transition-colors cursor-pointer text-xs"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="w-3.5 h-3.5 text-ec-ink-3 shrink-0" />
                <span className="truncate">Search 3,399 questions or companies...</span>
              </span>
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded-[3px] bg-ec-panel text-ec-ink-2 shrink-0">
                ⌘K
              </kbd>
            </button>

            {/* Right: Mobile Search, Streak, Theme Toggle, Profile */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setCommandOpen(true);
                }}
                className="md:hidden p-1.5 rounded-ec text-ec-ink-2 hover:text-ec-ink hover:bg-ec-sunken cursor-pointer"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>

              <span
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 h-8 rounded-ec bg-ec-panel font-mono text-xs font-medium text-ec-ink font-tabular"
                title="Current study streak"
              >
                <Flame className="w-3.5 h-3.5 text-ec-accent" />
                <span>{currentStreak}d</span>
              </span>

              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  toggleThemeMode();
                }}
                className="w-8 h-8 rounded-ec bg-ec-panel hover:bg-ec-sunken flex items-center justify-center text-ec-ink-2 hover:text-ec-ink transition-colors cursor-pointer"
                title={themeMode === 'dark' ? 'Switch to Warm Stone (Light)' : 'Switch to Anodized Charcoal (Dark)'}
                aria-label="Toggle theme mode"
              >
                {themeMode === 'dark' ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>

              {!isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setShowAuthModal(true);
                  }}
                  className="px-3 h-8 rounded-ec bg-ec-contrast text-ec-on-contrast font-sans font-semibold text-xs hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Sign In
                </button>
              ) : (
                <div className="relative" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setShowUserDropdown((prev) => !prev)}
                    className="flex items-center gap-2 pl-1 pr-1.5 h-8 rounded-ec hover:bg-ec-sunken/70 transition-colors cursor-pointer"
                  >
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                    ) : (
                      <span className="w-6 h-6 rounded-full bg-ec-contrast text-ec-on-contrast font-mono font-semibold text-[10px] flex items-center justify-center">
                        {userInitials}
                      </span>
                    )}
                    <ChevronDown className="w-3.5 h-3.5 text-ec-ink-3 hidden sm:block" />
                  </button>

                  {showUserDropdown && (
                    <div
                      className="absolute right-0 mt-2 w-56 rounded-ec-md bg-ec-panel border border-ec-hairline-strong p-1.5 z-50 font-sans text-xs animate-fade-in"
                      style={{ boxShadow: '4px 4px 0px var(--ec-shadow-ink)' }}
                      onClick={() => setShowUserDropdown(false)}
                    >
                      <div className="px-2.5 py-2 border-b border-ec-hairline mb-1">
                        <p className="font-semibold text-ec-ink truncate">{user.name}</p>
                        <p className="font-mono text-[11px] text-ec-ink-3 truncate">{user.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenPlanner()}
                        className="w-full text-left px-2.5 py-2 rounded-ec hover:bg-ec-sunken text-ec-ink-2 hover:text-ec-ink cursor-pointer"
                      >
                        Interview Planner
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenFlashcards()}
                        className="w-full text-left px-2.5 py-2 rounded-ec hover:bg-ec-sunken text-ec-ink-2 hover:text-ec-ink cursor-pointer"
                      >
                        Spaced Repetition
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenLeetCodeSync()}
                        className="w-full text-left px-2.5 py-2 rounded-ec hover:bg-ec-sunken text-ec-ink-2 hover:text-ec-ink cursor-pointer"
                      >
                        Import Solved Problems
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('/settings')}
                        className="w-full text-left px-2.5 py-2 rounded-ec hover:bg-ec-sunken text-ec-ink-2 hover:text-ec-ink border-t border-ec-hairline mt-1 pt-2 cursor-pointer"
                      >
                        Settings
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          sounds.playClick();
                          await logout();
                          navigate('/');
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-ec hover:bg-ec-hard-bg text-ec-hard flex items-center gap-2 border-t border-ec-hairline mt-1 pt-2 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </header>
        )}

        {/* Dynamic Page Content — no AnimatePresence mode="wait" around Outlet so routes never stall blank */}
        <main className="flex-1 min-w-0 bg-ec-canvas">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="w-full"
          >
            <ErrorBoundary key={location.pathname}>
              {children ?? <Outlet />}
            </ErrorBoundary>
          </motion.div>
        </main>
      </div>

      {/* Global Command Palette */}
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        questions={questions}
        companies={companies}
      />
    </div>
  );
};

export default AppSidebarLayout;
