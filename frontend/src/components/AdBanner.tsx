import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Crown, X, ArrowRight, ExternalLink, Sparkles } from 'lucide-react';
import { sounds } from '../utils/sound';

export type AdVariant = 'google-cloud' | 'aws' | 'jetbrains' | 'copilot' | 'auto';

export const DEFAULT_ADSENSE_CLIENT_ID = 'ca-pub-1661006527957477';

export const AD_SLOTS: Record<string, string> = {
  'questions-top-banner': '2282373316',
  'companies-top-banner': '7491477127',
  'progress-top-banner': '8260708979',
};

interface AdBannerProps {
  slotId?: string;
  format?: 'horizontal' | 'sidebar' | 'rectangle';
  variant?: AdVariant;
  className?: string;
}

export const AdBanner: React.FC<AdBannerProps> = ({
  slotId = 'default-slot',
  format = 'horizontal',
  variant = 'auto',
  className = '',
}) => {
  const { isPro, setShowSubscriptionModal } = useAuth();
  const [dismissed, setDismissed] = useState<boolean>(false);

  // Pro members get 100% ad-free experience - return null immediately
  if (isPro || dismissed) {
    return null;
  }

  const clientId = import.meta.env.VITE_GOOGLE_ADSENSE_CLIENT_ID || DEFAULT_ADSENSE_CLIENT_ID;
  const numericSlotId = AD_SLOTS[slotId] || (/^\d+$/.test(slotId) ? slotId : undefined);
  const isRealAdSense = !!clientId && clientId !== 'ca-pub-placeholder' && !!numericSlotId;

  // Dynamically inject AdSense script if client ID is configured and script is not yet in DOM
  useEffect(() => {
    if (isRealAdSense && numericSlotId) {
      const scriptId = 'google-adsense-sdk';
      const existingScript =
        document.getElementById(scriptId) ||
        document.querySelector('script[src*="adsbygoogle.js"]');

      if (!existingScript) {
        const script = document.createElement('script');
        script.id = scriptId;
        script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`;
        script.async = true;
        script.crossOrigin = 'anonymous';
        document.head.appendChild(script);
      }

      try {
        if (typeof window !== 'undefined') {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        }
      } catch {
        // Suppress adblocker/pre-render errors
      }
    }
  }, [numericSlotId, isRealAdSense, clientId]);

  // Determine active display variant
  const activeVariant: AdVariant = (() => {
    if (variant !== 'auto') return variant;
    if (format === 'sidebar' || format === 'rectangle') return 'copilot';
    if (slotId.includes('community')) return 'jetbrains';
    if (slotId.includes('dash') || slotId.includes('overview')) return 'google-cloud';
    return 'aws';
  })();

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    sounds.playClick();
    setDismissed(true);
  };

  const handleUpgradeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    sounds.playClick();
    setShowSubscriptionModal(true);
  };

  return (
    <div className={`relative group select-none font-sans ${className}`}>
      {/* Real AdSense Unit when configured */}
      {isRealAdSense && numericSlotId ? (
        <div className="w-full overflow-hidden rounded-ec-md bg-ec-panel border border-ec-hairline p-2 flex flex-col items-center justify-center">
          <div className="w-full flex items-center justify-between text-[10px] text-ec-ink-3 pb-1 px-1">
            <span className="font-mono text-[9px] uppercase tracking-wider font-semibold">Advertisement</span>
            <button
              onClick={handleUpgradeClick}
              className="text-ec-medium hover:text-ec-medium transition-colors flex items-center gap-1 font-medium cursor-pointer"
            >
              <Crown className="w-3 h-3" />
              <span>Remove Ads with Pro</span>
            </button>
          </div>
          <ins
            className="adsbygoogle"
            style={{ display: 'block', minHeight: format === 'horizontal' ? '90px' : '250px' }}
            data-ad-client={clientId}
            data-ad-slot={numericSlotId}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        </div>
      ) : format === 'sidebar' || format === 'rectangle' ? (
        /* ========================================================= */
        /* AD SLOT 2: SIDEBAR / RIGHT RAIL (Cursor AI)               */
        /* ========================================================= */
        <div
          onClick={() => window.open('https://www.cursor.com', '_blank')}
          className="relative overflow-hidden rounded-2xl bg-ec-contrast text-ec-on-contrast border border-ec-hairline p-5 transition-all hover:border-ec-hairline hover: cursor-pointer group flex flex-col justify-between min-h-[290px]"
        >
          {/* Top Row: AD Tag + Close */}
          <div className="flex items-center justify-between z-10">
            <span className="px-2 py-0.5 rounded bg-[#0C0B0A]/65 border border-ec-hairline text-[10px] font-bold text-ec-ink-2 font-mono tracking-wider">
              AD
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleUpgradeClick}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] text-ec-medium hover:text-ec-medium flex items-center gap-1"
                title="Remove ads with Pro"
              >
                <Crown className="w-3 h-3" />
                <span>Ad-Free</span>
              </button>
              <button
                onClick={handleDismiss}
                className="p-1 rounded-md text-ec-ink-3 hover:text-ec-ink-2 hover:bg-ec-sunken transition-colors"
                title="Dismiss ad"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Body Content */}
          <div className="space-y-2 mt-3 z-10">
            {/* Cursor AI Branding */}
            <div className="flex items-center gap-2 text-ec-ink">
              <Sparkles className="w-5 h-5 text-ec-ink-2" />
              <span className="font-bold text-sm tracking-tight font-sans">Cursor AI</span>
            </div>

            <h3 className="text-xl font-extrabold text-ec-ink tracking-tight leading-snug">
              Code faster with AI
            </h3>
            <p className="text-xs text-ec-ink-2 max-w-[220px] leading-relaxed">
              Turn ideas into working software, instantly.
            </p>
          </div>

          {/* CTA + Isometric Graphic */}
          <div className="flex items-end justify-between mt-4 z-10">
            <button className="px-4 py-2 rounded-xl bg-ec-accent hover:bg-ec-accent-hover text-ec-on-accent font-bold text-xs shadow-lg transition-all flex items-center gap-1.5 group-hover:translate-x-0.5">
              <span>Try for free</span>
              <span>&rarr;</span>
            </button>

            {/* 3D Glowing Isometric Graphic */}
            <div className="relative w-24 h-24 -mr-3 -mb-3 opacity-90">
              <svg viewBox="0 0 100 100" className="w-full h-full ">
                {/* Isometric Cube 1 */}
                <polygon points="50,15 80,32 50,49 20,32" fill="#818CF8" />
                <polygon points="20,32 50,49 50,85 20,68" fill="#4F46E5" />
                <polygon points="80,32 50,49 50,85 80,68" fill="#6366F1" />
                {/* Secondary step cube */}
                <polygon points="75,55 95,66 75,77 55,66" fill="#A5B4FC" opacity="0.8" />
                <polygon points="55,66 75,77 75,95 55,84" fill="#6366F1" opacity="0.8" />
                <polygon points="95,66 75,77 75,95 95,84" fill="#818CF8" opacity="0.8" />
              </svg>
            </div>
          </div>

          {/* Background Ambient Glow */}
          <div className="absolute -bottom-10 -right-10 w-36 h-36 bg-ec-sunken rounded-full blur-2xl pointer-events-none" />
        </div>
      ) : activeVariant === 'google-cloud' ? (
        /* ========================================================= */
        /* AD SLOT 1: TOP BANNER (Google Cloud)                      */
        /* ========================================================= */
        <div
          onClick={() => window.open('https://cloud.google.com/', '_blank')}
          className="relative overflow-hidden rounded-2xl bg-ec-contrast text-ec-on-contrast border border-ec-hairline px-4 py-3.5 sm:px-6 sm:py-4 transition-all hover:border-blue-400/40 hover: cursor-pointer group flex items-center justify-between gap-4"
        >
          {/* Left: AD Pill + Logo + Copy */}
          <div className="flex items-center gap-3.5 sm:gap-5 min-w-0">
            {/* AD Badge */}
            <span className="shrink-0 px-2 py-0.5 rounded bg-[#0C0B0A]/65 border border-ec-hairline text-[10px] font-bold text-ec-ink-2 font-mono tracking-wider">
              AD
            </span>

            {/* Google Cloud 3D Polygonal Prism Graphic */}
            <div className="shrink-0 w-10 h-10 flex items-center justify-center">
              <svg viewBox="0 0 40 40" className="w-10 h-10 ">
                <polygon points="20,4 36,34 20,28" fill="#4285F4" />
                <polygon points="20,4 4,34 20,28" fill="#8AB4F8" />
                <polygon points="20,28 36,34 20,38" fill="#1A73E8" />
                <polygon points="20,28 4,34 20,38" fill="#669DF6" />
              </svg>
            </div>

            {/* Text Content */}
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-sm sm:text-base font-extrabold text-ec-ink tracking-tight">
                  Build what&apos;s next.
                </h4>
              </div>
              <p className="text-xs text-ec-ink-2 truncate max-w-xs sm:max-w-md mt-0.5">
                Deploy faster with cloud tools for developers.
              </p>
            </div>
          </div>

          {/* Right: Brand Text + CTA Button + Close */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <span className="hidden md:inline-block text-xs font-semibold text-ec-ink-2 font-sans tracking-tight">
              Google Cloud
            </span>

            <button className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-ec-panel hover:bg-ec-panel text-ec-ink font-bold text-xs shadow-md shadow-blue-500/20 transition-all flex items-center gap-1.5 group-hover:translate-x-0.5">
              <span>Get Started</span>
              <span className="text-sm">&rarr;</span>
            </button>

            <button
              onClick={handleDismiss}
              className="p-1 rounded-md text-ec-ink-3 hover:text-ec-ink-2 hover:bg-ec-sunken transition-colors"
              title="Dismiss ad"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Ambient Glow */}
          <div className="absolute top-0 right-1/4 w-40 h-full bg-blue-500/5 blur-xl pointer-events-none" />
        </div>
      ) : activeVariant === 'jetbrains' ? (
        /* ========================================================= */
        /* AD SLOT 1: TOP BANNER (JetBrains)                         */
        /* ========================================================= */
        <div
          onClick={() => window.open('https://www.jetbrains.com/', '_blank')}
          className="relative overflow-hidden rounded-2xl bg-ec-contrast text-ec-on-contrast border border-pink-500/20 px-4 py-3.5 sm:px-6 sm:py-4 transition-all hover:border-pink-400/40 hover: cursor-pointer group flex items-center justify-between gap-4"
        >
          {/* Left: AD Pill + Logo + Copy */}
          <div className="flex items-center gap-3.5 sm:gap-5 min-w-0">
            <span className="shrink-0 px-2 py-0.5 rounded bg-[#0C0B0A]/65 border border-ec-hairline text-[10px] font-bold text-ec-ink-2 font-mono tracking-wider">
              AD
            </span>

            {/* JetBrains Logo Square */}
            <div className="shrink-0 w-10 h-10 rounded-lg bg-ec-contrast text-ec-on-contrast p-1.5 flex flex-col justify-between shadow-md">
              <div className="w-3 h-0.5 bg-black" />
              <div className="font-black text-[8px] tracking-tighter text-black leading-none uppercase">
                JET<br/>BRAINS
              </div>
            </div>

            {/* Text */}
            <div className="min-w-0">
              <h4 className="text-sm sm:text-base font-extrabold text-ec-ink tracking-tight">
                Build Better Developers
              </h4>
              <p className="text-xs text-ec-ink-2 truncate max-w-xs sm:max-w-md mt-0.5">
                Tools for every step of your coding journey.
              </p>
            </div>
          </div>

          {/* Right: Products + CTA Button + Close */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <div className="hidden lg:block text-right">
              <p className="text-xs font-semibold text-ec-ink">
                IntelliJ IDEA &bull; PyCharm &bull; WebStorm
              </p>
              <p className="text-[11px] text-ec-ink-3">Smarter tools. Brighter developers.</p>
            </div>

            <button className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-[#FC1963] hover:bg-[#E01050] text-ec-ink font-bold text-xs shadow-md shadow-pink-500/20 transition-all flex items-center gap-1.5 group-hover:translate-x-0.5">
              <span>Try for Free</span>
              <span className="text-sm">&rarr;</span>
            </button>

            <button
              onClick={handleDismiss}
              className="p-1 rounded-md text-ec-ink-3 hover:text-ec-ink-2 hover:bg-ec-sunken transition-colors"
              title="Dismiss ad"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Ambient Glow */}
          <div className="absolute top-0 right-1/4 w-40 h-full bg-pink-500/5 blur-xl pointer-events-none" />
        </div>
      ) : (
        /* ========================================================= */
        /* AD SLOT 1: TOP BANNER (Amazon Web Services / AWS)         */
        /* ========================================================= */
        <div
          onClick={() => window.open('https://aws.amazon.com/', '_blank')}
          className="relative overflow-hidden rounded-2xl bg-ec-contrast text-ec-on-contrast border border-ec-medium/30 px-4 py-3.5 sm:px-6 sm:py-4 transition-all hover:border-amber-400/40 hover: cursor-pointer group flex items-center justify-between gap-4"
        >
          {/* Left: AD Pill + AWS Logo + Copy */}
          <div className="flex items-center gap-3.5 sm:gap-5 min-w-0">
            <span className="shrink-0 px-2 py-0.5 rounded bg-[#0C0B0A]/65 border border-ec-hairline text-[10px] font-bold text-ec-ink-2 font-mono tracking-wider">
              AD
            </span>

            {/* AWS Logo */}
            <div className="shrink-0 w-12 flex flex-col items-center">
              <span className="text-ec-ink font-black text-base tracking-tighter leading-none font-sans">
                aws
              </span>
              <svg className="w-10 h-2.5 fill-[#FF9900]" viewBox="0 0 60 15">
                <path d="M5 2 Q30 15 55 2 Q30 9 5 2 Z" />
              </svg>
            </div>

            {/* Text */}
            <div className="min-w-0">
              <h4 className="text-sm sm:text-base font-extrabold text-ec-ink tracking-tight">
                Build what&apos;s next.
              </h4>
              <p className="text-xs text-ec-ink-2 truncate max-w-xs sm:max-w-md mt-0.5">
                Get started with AWS and turn your ideas into real-world solutions.
              </p>
            </div>
          </div>

          {/* Center Graphic: 3D Wireframe Cube */}
          <div className="hidden xl:flex items-center gap-3">
            <div className="w-8 h-8 opacity-80">
              <svg viewBox="0 0 40 40" className="w-full h-full stroke-purple-400/60 fill-purple-500/20 stroke-[1.5]">
                <polygon points="20,5 35,14 20,23 5,14" />
                <polygon points="5,14 20,23 20,37 5,28" />
                <polygon points="35,14 20,23 20,37 35,28" />
              </svg>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-ec-ink">Amazon Web Services</p>
              <p className="text-[10px] text-ec-ink-3">Scalable. Reliable. Secure.</p>
            </div>
          </div>

          {/* Right: CTA Button + Close */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <button className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-[#FF9900] hover:bg-[#E88B00] text-black font-extrabold text-xs shadow-md shadow-amber-500/20 transition-all flex items-center gap-1.5 group-hover:translate-x-0.5">
              <span>Get Started</span>
              <span className="text-sm">&rarr;</span>
            </button>

            <button
              onClick={handleDismiss}
              className="p-1 rounded-md text-ec-ink-3 hover:text-ec-ink-2 hover:bg-ec-sunken transition-colors"
              title="Dismiss ad"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Ambient Glow */}
          <div className="absolute top-0 right-1/4 w-40 h-full bg-ec-accent/5 blur-xl pointer-events-none" />
        </div>
      )}
    </div>
  );
};
