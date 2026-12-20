import React from 'react';
import { useLenis } from 'lenis/react';
import {
  ArrowRight,
  ArrowUpRight,
  Sun,
  Moon,
  Clock,
  RotateCcw,
  Target,
  BarChart2,
  Building2,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useThemeAccent } from '../context/ThemeAccentContext';
import { sounds } from '../utils/sound';
import { openGoogleConsentSettings } from '../utils/consent';
import { BrandMark } from './ui/BrandMark';
import { Button } from './ui/Button';

interface LandingPageProps {
  onGetStarted: () => void;
  onSignIn: () => void;
}

const COMPANY_TICKER = [
  { name: 'GOOGLE', count: '142 Q' },
  { name: 'AMAZON', count: '128 Q' },
  { name: 'META', count: '96 Q' },
  { name: 'MICROSOFT', count: '88 Q' },
  { name: 'APPLE', count: '74 Q' },
  { name: 'STRIPE', count: '52 Q' },
  { name: 'UBER', count: '61 Q' },
  { name: 'BLOOMBERG', count: '84 Q' },
  { name: 'NETFLIX', count: '43 Q' },
  { name: 'AIRBNB', count: '39 Q' },
];

const PIPELINE_STEPS = [
  {
    index: '01',
    title: 'Pick your target company',
    body: 'Filter 3,399 verified questions by exact recency window — 30 days, 3 months, 6 months, or all time — across 659 engineering teams.',
    meta: '659 COMPANIES INDEXED',
  },
  {
    index: '02',
    title: 'Retain with spaced repetition',
    body: 'Log personal notes, confidence, and optimal trade-offs. EdgeCase surfaces problems right before your recall curve drops.',
    meta: 'SM-2 REVIEW QUEUE',
  },
  {
    index: '03',
    title: 'Drill under real clock pressure',
    body: 'Run timed coding, behavioral, or mixed mock rounds matched to your company difficulty distribution with structured debriefs.',
    meta: '45:00 TIMED SESSIONS',
  },
];

const TOP_COMPANIES_TABLE = [
  { rank: '01', name: 'Google', questions: 142, recency: '94% active', topPattern: 'Graphs · DP', diff: 'Hard' },
  { rank: '02', name: 'Amazon', questions: 128, recency: '91% active', topPattern: 'Arrays · Trees', diff: 'Medium' },
  { rank: '03', name: 'Meta', questions: 96, recency: '93% active', topPattern: 'BFS · Two Pointers', diff: 'Medium' },
  { rank: '04', name: 'Microsoft', questions: 88, recency: '86% active', topPattern: 'Strings · Design', diff: 'Medium' },
  { rank: '05', name: 'Stripe', questions: 52, recency: '89% active', topPattern: 'Parsing · Hash Map', diff: 'Hard' },
  { rank: '06', name: 'Uber', questions: 61, recency: '84% active', topPattern: 'Shortest Path · Heaps', diff: 'Medium' },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, onSignIn }) => {
  const { isAuthenticated, setShowAuthModal } = useAuth();
  const { themeMode, toggleThemeMode } = useThemeAccent();
  const lenis = useLenis();

  const handleAnchorScroll = (e: React.MouseEvent<HTMLAnchorElement>, selector: string) => {
    e.preventDefault();
    sounds.playClick();
    const el = document.querySelector(selector);
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el as HTMLElement, { offset: -56, duration: 1.05 });
    } else {
      const top = el.getBoundingClientRect().top + window.scrollY - 56;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const handleLaunch = () => {
    sounds.playClick();
    if (isAuthenticated) {
      onGetStarted();
    } else {
      setShowAuthModal(true);
    }
  };

  return (
    <div className="min-h-screen bg-ec-canvas text-ec-ink flex flex-col font-sans overflow-x-hidden transition-colors duration-150">
      {/* Calm Architectural Header */}
      <header className="sticky top-0 z-40 h-14 bg-ec-canvas/95 border-b border-ec-hairline px-5 sm:px-8 lg:px-12">
        <div className="max-w-[1280px] mx-auto h-full flex items-center justify-between gap-6">
          <a href="#hero" onClick={(e) => handleAnchorScroll(e, '#hero')} className="flex items-center">
            <BrandMark showBadge />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-ec-ink-2">
            <a href="#companies" onClick={(e) => handleAnchorScroll(e, '#companies')} className="hover:text-ec-ink transition-colors">
              Companies
            </a>
            <a href="#pipeline" onClick={(e) => handleAnchorScroll(e, '#pipeline')} className="hover:text-ec-ink transition-colors">
              Method
            </a>
            <a href="#features" onClick={(e) => handleAnchorScroll(e, '#features')} className="hover:text-ec-ink transition-colors">
              Workspace
            </a>
            <a href="#pricing" onClick={(e) => handleAnchorScroll(e, '#pricing')} className="hover:text-ec-ink transition-colors">
              Access
            </a>
            <a href="/about" className="hover:text-ec-ink transition-colors">
              About
            </a>
            <a href="/contact" className="hover:text-ec-ink transition-colors">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                toggleThemeMode();
              }}
              className="w-8 h-8 rounded-ec bg-ec-panel hover:bg-ec-sunken flex items-center justify-center text-ec-ink-2 hover:text-ec-ink transition-colors cursor-pointer"
              title={themeMode === 'dark' ? 'Switch to Warm Stone' : 'Switch to Anodized Charcoal'}
              aria-label="Toggle theme mode"
            >
              {themeMode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {isAuthenticated ? (
              <Button variant="tactile" size="sm" onClick={handleLaunch}>
                <span>Open Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    onSignIn();
                  }}
                  className="hidden sm:inline-flex items-center px-3 h-8 rounded-ec text-[13px] font-medium text-ec-ink-2 hover:text-ec-ink hover:bg-ec-sunken/70 transition-colors cursor-pointer"
                >
                  Sign in
                </button>
                <Button variant="tactile" size="sm" onClick={handleLaunch}>
                  <span>Start Preparing</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section id="hero" className="relative px-5 sm:px-8 lg:px-12 pt-12 sm:pt-16 lg:pt-20 pb-14 lg:pb-20">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 space-y-7">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ec-ink-2">
              <span className="w-2 h-2 rounded-full bg-ec-accent" />
              <span>659 Companies · 3,399 Verified Questions</span>
            </div>

            <h1 className="text-[42px] sm:text-[56px] lg:text-[64px] font-bold text-ec-ink leading-[1.02] tracking-[-0.04em]">
              Know what they ask.
              <br />
              Master every{' '}
              <span className="font-serif italic font-normal text-[1.12em] text-ec-accent tracking-[-0.01em] whitespace-nowrap">
                edge case.
              </span>
            </h1>

            <p className="text-base sm:text-[17px] text-ec-ink-2 leading-relaxed max-w-lg">
              Company-wise technical interview intelligence, spaced-repetition review queues, and timed mock rounds — crafted like an engineering field manual, not a noisy grind tracker.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button variant="tactile" size="lg" onClick={handleLaunch}>
                <span>{isAuthenticated ? 'Enter Dashboard' : 'Start Preparing'}</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
              <a
                href="#companies"
                onClick={(e) => handleAnchorScroll(e, '#companies')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-ec border border-ec-hairline-strong text-sm font-semibold text-ec-ink hover:bg-ec-sunken/70 transition-colors"
              >
                <Building2 className="w-4 h-4 text-ec-ink-2" />
                <span>Explore Index</span>
              </a>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-ec-hairline max-w-md font-tabular">
              <div>
                <p className="font-mono text-xl sm:text-2xl font-semibold text-ec-ink">659</p>
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ec-ink-3 mt-0.5">
                  Companies
                </p>
              </div>
              <div>
                <p className="font-mono text-xl sm:text-2xl font-semibold text-ec-ink">3,399</p>
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ec-ink-3 mt-0.5">
                  Questions
                </p>
              </div>
              <div>
                <p className="font-mono text-xl sm:text-2xl font-semibold text-ec-accent">30D</p>
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ec-ink-3 mt-0.5">
                  Recency Signal
                </p>
              </div>
            </div>
          </div>

          {/* Right Editorial Plate — Daylight <-> Late-Night Desk-Lamp Animation */}
          <div className="lg:col-span-6">
            <figure
              className={`rounded-ec-md overflow-hidden bg-ec-contrast border border-ec-contrast-border transition-colors duration-700 ${
                themeMode === 'dark' ? 'ec-plate-night' : 'ec-plate-day'
              }`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-ec-panel transition-colors duration-700">
                {/* Base studio photo with smooth exposure & contrast shift */}
                <img
                  src="/images/landing/swiss-lab-hero.jpg"
                  alt="EdgeCase drafting desk with binary tree diagram and mechanical timer"
                  className="ec-plate-img w-full h-full object-cover select-none"
                />

                {/* Light mode: warm stone glaze + slow drifting morning sunbeam */}
                <div className="ec-plate-stone-wash absolute inset-0 pointer-events-none" />
                <div className="ec-plate-sunbeam absolute -inset-y-1/2 -left-1/4 w-[70%] pointer-events-none" />

                {/* Dark mode: deep charcoal vignette melting edges + breathing warm desk-lamp cone */}
                <div className="ec-plate-vignette absolute inset-0 pointer-events-none" />
                <div className="ec-plate-lamp absolute inset-0 pointer-events-none" />

                {/* Dark mode: subtle orange focus glow pulsing on the circled edge-case node */}
                <div
                  className="ec-plate-node-glow absolute w-24 h-24 rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2"
                  style={{ left: '68.5%', top: '57.5%' }}
                />
              </div>
              <figcaption className="px-4 py-3 flex items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.07em] text-ec-on-contrast bg-ec-contrast">
                <span>
                  FIG. 01 — Binary Tree Edge Case /{' '}
                  <span className="text-ec-contrast-muted">
                    {themeMode === 'dark' ? 'Night Study' : 'Timed Drill'}
                  </span>
                </span>
                <span className="text-ec-accent shrink-0 font-tabular">45:00</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* KINETIC CHARCOAL COMPANY TICKER */}
      <div className="w-full bg-ec-contrast text-ec-on-contrast border-y border-ec-contrast-border overflow-hidden py-3.5 select-none">
        <div className="ec-marquee-track flex items-center gap-10 px-6">
          {[...COMPANY_TICKER, ...COMPANY_TICKER].map((co, idx) => (
            <span
              key={`${co.name}-${idx}`}
              className="inline-flex items-center gap-3 font-mono text-xs tracking-[0.09em] whitespace-nowrap"
            >
              <span className="text-ec-on-contrast font-medium">{co.name}</span>
              <span className="text-ec-contrast-muted font-tabular">{co.count}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-ec-accent" />
            </span>
          ))}
        </div>
      </div>

      {/* SECTION: 3-COLUMN FEATURE ROW */}
      <section id="features" className="scroll-mt-14 px-5 sm:px-8 lg:px-12 py-16 lg:py-20 border-b border-ec-hairline">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-0 md:divide-x divide-ec-hairline">
          <div className="md:pr-10 space-y-3">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ec-accent">
              <BarChart2 className="w-4 h-4" />
              <span>01 · Signal</span>
            </div>
            <h2 className="text-xl font-bold text-ec-ink tracking-[-0.02em]">
              Company Frequency Index
            </h2>
            <p className="text-sm text-ec-ink-2 leading-relaxed">
              Stop solving random problems. Rank exact questions asked by your target team over the last 30 days, 3 months, or 6 months with cross-company overlap.
            </p>
          </div>

          <div className="md:px-10 space-y-3">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ec-accent">
              <RotateCcw className="w-4 h-4" />
              <span>02 · Retention</span>
            </div>
            <h2 className="text-xl font-bold text-ec-ink tracking-[-0.02em]">
              Spaced Repetition Queue
            </h2>
            <p className="text-sm text-ec-ink-2 leading-relaxed">
              Save insights, complexity notes, and confidence ratings inside your problem notebook. EdgeCase schedules reviews before hard patterns fade.
            </p>
          </div>

          <div className="md:pl-10 space-y-3">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ec-accent">
              <Clock className="w-4 h-4" />
              <span>03 · Composure</span>
            </div>
            <h2 className="text-xl font-bold text-ec-ink tracking-[-0.02em]">
              Timed Mock Simulator
            </h2>
            <p className="text-sm text-ec-ink-2 leading-relaxed">
              Simulate realistic coding, behavioral, and mixed rounds under a live clock, complete with post-session debriefs and speed benchmarks.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION: COMPANY FREQUENCY SAMPLE TABLE */}
      <section id="companies" className="scroll-mt-14 px-5 sm:px-8 lg:px-12 py-16 lg:py-20 border-b border-ec-hairline">
        <div className="max-w-[1280px] mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ec-ink-3">
                Index Preview
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-ec-ink tracking-[-0.03em]">
                High-signal teams,{' '}
                <span className="font-serif italic font-normal text-ec-ink-2">sorted by recency.</span>
              </h2>
            </div>
            <Button variant="outline" size="sm" onClick={handleLaunch}>
              <span>Browse all 659 companies</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Button>
          </div>

          <div className="rounded-ec-md bg-ec-panel overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-ec-hairline font-mono text-[11px] uppercase tracking-[0.06em] text-ec-ink-3">
                  <th className="py-3 px-5 font-medium w-16">Rank</th>
                  <th className="py-3 px-5 font-medium">Company</th>
                  <th className="py-3 px-5 font-medium">Verified Q</th>
                  <th className="py-3 px-5 font-medium">Top Patterns</th>
                  <th className="py-3 px-5 font-medium">Recency</th>
                  <th className="py-3 px-5 font-medium text-right">Bar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ec-hairline text-sm">
                {TOP_COMPANIES_TABLE.map((row) => (
                  <tr
                    key={row.name}
                    onClick={handleLaunch}
                    className="h-12 hover:bg-ec-sunken/50 transition-colors cursor-pointer"
                  >
                    <td className="px-5 font-mono text-xs text-ec-ink-3 font-tabular">{row.rank}</td>
                    <td className="px-5 font-semibold text-ec-ink">{row.name}</td>
                    <td className="px-5 font-mono text-xs text-ec-ink font-tabular">{row.questions}</td>
                    <td className="px-5 text-xs text-ec-ink-2">{row.topPattern}</td>
                    <td className="px-5 font-mono text-xs text-ec-ink-2 font-tabular">{row.recency}</td>
                    <td className="px-5 text-right">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          row.diff === 'Hard' ? 'text-ec-hard' : 'text-ec-medium'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            row.diff === 'Hard' ? 'bg-ec-hard' : 'bg-ec-medium'
                          }`}
                        />
                        {row.diff}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION: PIPELINE */}
      <section id="pipeline" className="scroll-mt-14 px-5 sm:px-8 lg:px-12 py-16 lg:py-20 border-b border-ec-hairline">
        <div className="max-w-[1280px] mx-auto space-y-10">
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ec-ink-3">
              The Method
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-ec-ink tracking-[-0.03em]">
              Three steps from prep{' '}
              <span className="font-serif italic font-normal text-ec-ink-2">to offer.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PIPELINE_STEPS.map((step) => (
              <div key={step.index} className="rounded-ec-md bg-ec-panel p-6 flex flex-col justify-between gap-8">
                <div className="space-y-3">
                  <p className="font-mono text-xs text-ec-accent font-semibold tracking-[0.08em]">
                    STEP {step.index}
                  </p>
                  <h3 className="text-lg font-bold text-ec-ink tracking-[-0.02em]">{step.title}</h3>
                  <p className="text-sm text-ec-ink-2 leading-relaxed">{step.body}</p>
                </div>
                <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-ec-ink-3 pt-4 border-t border-ec-hairline">
                  {step.meta}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION: FINAL CHARCOAL CTA MODULE */}
      <section id="pricing" className="scroll-mt-14 px-5 sm:px-8 lg:px-12 py-16 lg:py-20">
        <div className="max-w-[1280px] mx-auto">
          <div className="rounded-ec-md bg-ec-contrast text-ec-on-contrast p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ec-accent">
                Free to start · Warm Stone &amp; Dark Modes Included
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-[-0.03em] leading-tight">
                Stop grinding blind.{' '}
                <span className="font-serif italic font-normal text-ec-contrast-muted">
                  Prepare with signal.
                </span>
              </h2>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-ec-contrast-muted font-sans">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-ec-accent" />
                  3,399 verified questions
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-ec-accent" />
                  Multi-language solutions
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-ec-accent" />
                  Spaced repetition &amp; mocks
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleLaunch}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-ec bg-ec-accent text-ec-on-accent font-sans font-semibold text-sm hover:bg-ec-accent-hover transition-colors cursor-pointer"
              >
                <Target className="w-4 h-4" />
                <span>{isAuthenticated ? 'Go to Dashboard' : 'Create Free Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-ec-hairline px-5 sm:px-8 lg:px-12 py-6">
        <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ec-ink-3 font-sans">
          <div className="flex items-center gap-3">
            <BrandMark size="sm" />
            <span>·</span>
            <span className="font-mono text-[11px]">edgecase.cheat-code.in</span>
          </div>
          <div className="flex items-center gap-5 flex-wrap justify-center">
            <a href="/about" className="hover:text-ec-ink transition-colors">
              About
            </a>
            <a href="/contact" className="hover:text-ec-ink transition-colors">
              Contact
            </a>
            <a href="/privacy" className="hover:text-ec-ink transition-colors">
              Privacy
            </a>
            <a href="/terms" className="hover:text-ec-ink transition-colors">
              Terms
            </a>
            <button
              type="button"
              onClick={() => openGoogleConsentSettings()}
              className="hover:text-ec-ink transition-colors cursor-pointer"
            >
              Ad Preferences
            </button>
          </div>
        </div>

        {/* Legal & Trademark Disclaimer Bar */}
        <div className="max-w-[1280px] mx-auto mt-5 pt-4 border-t border-ec-hairline text-[11px] text-ec-ink-3 leading-relaxed text-center sm:text-left">
          <p>
            <strong>Disclaimer:</strong> LeetCode is a registered trademark of LeetCode LLC. All company names, logos, and trademarks (including Google, Meta, Amazon, Microsoft, Apple, Netflix, and others) are the property of their respective trademark owners. EdgeCase is an independent educational platform created by independent developers to help engineers prepare for technical interviews and is not affiliated with, endorsed by, maintained, or sponsored by LeetCode LLC or any referenced companies.
          </p>
        </div>
      </footer>
    </div>
  );
};
