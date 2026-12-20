import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, ArrowLeft, FileText, Lock, Eye, CheckCircle2, AlertTriangle } from 'lucide-react';
import { openGoogleConsentSettings } from '../utils/consent';
import { BrandMark } from './ui/BrandMark';

interface LegalPageProps {
  type: 'privacy' | 'terms';
}

export const LegalPage: React.FC<LegalPageProps> = ({ type }) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-ec-canvas text-ec-ink font-sans selection:bg-ec-accent/25 selection:text-ec-ink">
      {/* Top Navbar */}
      <header className="border-b border-ec-hairline bg-ec-canvas/95 sticky top-0 z-30 px-4 sm:px-8 h-14 flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-xs font-semibold text-ec-ink-2 hover:text-ec-ink transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2.5">
          <BrandMark size="sm" />
          <span className="text-ec-ink-3">/</span>
          <span className="text-xs text-ec-accent font-mono uppercase">
            {type === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-ec-ink-2">
          <button onClick={() => navigate('/about')} className="hover:text-ec-ink transition-colors cursor-pointer hidden sm:inline-block">
            About
          </button>
          <button onClick={() => navigate('/contact')} className="hover:text-ec-ink transition-colors cursor-pointer hidden sm:inline-block">
            Contact
          </button>
          <button onClick={() => navigate('/')} className="hover:text-ec-accent transition-colors cursor-pointer">
            Home
          </button>
        </div>
      </header>

      {/* Main Document Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-8">
        {type === 'privacy' ? (
          <article className="space-y-8">
            <div className="space-y-3 border-b border-ec-hairline pb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-ec bg-ec-accent-soft border border-ec-accent/30 text-ec-accent text-xs font-mono">
                <Shield className="w-3.5 h-3.5" />
                <span>GDPR, CCPA &amp; Google AdSense Compliant</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-ec-ink tracking-tight">
                Privacy Policy
              </h1>
              <p className="text-xs text-ec-ink-3 font-mono">
                Last updated: December 2026 • Effective immediately
              </p>
            </div>

            <section className="space-y-4 text-ec-ink-2 text-sm sm:text-base leading-relaxed">
              <p>
                At <strong className="text-ec-ink">EdgeCase</strong> (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;), accessible from our website, the privacy of our visitors and students is of paramount importance. This Privacy Policy document outlines the types of personal and technical information that is recorded and collected by EdgeCase, and how we use, protect, and process it in compliance with global standards including the EU General Data Protection Regulation (GDPR) and the California Consumer Privacy Act (CCPA/CPRA).
              </p>

              <h2 className="text-xl font-bold text-ec-ink pt-4 flex items-center gap-2">
                <Eye className="w-5 h-5 text-ec-accent" />
                <span>1. Google AdSense &amp; Third-Party Advertising Cookies</span>
              </h2>
              <p>
                We use <strong className="text-ec-ink">Google AdSense</strong> to serve advertisements across our platform to keep verified company interview prep accessible to all students and engineers.
              </p>
              <ul className="list-disc list-inside space-y-2 text-ec-ink-2 pl-2">
                <li>
                  <strong className="text-ec-ink">Third-party vendors</strong>, including Google, use cookies to serve ads based on a user&apos;s prior visits to our website or other websites on the Internet.
                </li>
                <li>
                  Google&apos;s use of advertising cookies enables it and its partners to serve ads to our users based on their visit to EdgeCase and other sites across the Internet.
                </li>
                <li>
                  Users may opt out of personalized advertising at any time by visiting{' '}
                  <a href="https://www.google.com/settings/ads" target="_blank" rel="noreferrer" className="text-ec-accent hover:underline">
                    Google Ads Settings
                  </a>{' '}
                  or{' '}
                  <a href="https://www.aboutads.info/choices/" target="_blank" rel="noreferrer" className="text-ec-accent hover:underline">
                    www.aboutads.info
                  </a>.
                </li>
              </ul>

              <div className="mt-3 p-4 rounded-ec-md bg-ec-panel border border-ec-hairline flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-ec-ink">EEA, UK &amp; Switzerland Cookie Consent</p>
                  <p className="text-[11px] text-ec-ink-2">
                    Review, modify, or revoke your advertising consent choices at any time via Google&apos;s certified CMP.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openGoogleConsentSettings}
                  className="px-4 py-2 rounded-ec bg-ec-accent hover:bg-ec-accent-hover text-ec-on-accent text-xs font-semibold transition-colors cursor-pointer shrink-0"
                >
                  Privacy &amp; Cookie Settings
                </button>
              </div>

              <h2 className="text-xl font-bold text-ec-ink pt-4 flex items-center gap-2">
                <Lock className="w-5 h-5 text-ec-accent" />
                <span>2. Information We Collect</span>
              </h2>
              <p>
                When you create an account or practice on EdgeCase, we collect the minimum necessary data to synchronize your progress:
              </p>
              <ul className="list-disc list-inside space-y-1 text-ec-ink-2 pl-2">
                <li>Account details (name, email address, hashed credentials, or OAuth profile identifier).</li>
                <li>Practice telemetry (solved questions, daily streaks, spaced repetition review intervals, mock interview scores).</li>
                <li>Technical logs (browser type, timestamp, IP address for security rate limiting and fraud prevention).</li>
              </ul>

              <h2 className="text-xl font-bold text-ec-ink pt-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-ec-accent" />
                <span>3. How We Use Your Information</span>
              </h2>
              <p>
                The information we collect is used solely to provide, operate, and maintain our interview preparation features, analyze user patterns to index relevant interview questions, and prevent malicious access. We never sell your personal data to third parties.
              </p>

              <h2 className="text-xl font-bold text-ec-ink pt-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-ec-accent" />
                <span>4. GDPR &amp; CCPA Data Rights</span>
              </h2>
              <p>
                Under applicable global privacy laws, you possess the right to access, rectify, or request complete deletion of your personal account data at any time. To exercise these rights, please contact our privacy compliance team.
              </p>

              <h2 className="text-xl font-bold text-ec-ink pt-4">
                5. Contact Information
              </h2>
              <p>
                If you have questions about our Privacy Policy or wish to request data deletion, contact our administrative team at{' '}
                <a href="mailto:support@cheatcode.dev" className="text-ec-accent font-mono hover:underline">support@cheatcode.dev</a>{' '}
                or visit our <a href="/contact" className="text-ec-accent hover:underline">Contact Page</a>.
              </p>
            </section>
          </article>
        ) : (
          <article className="space-y-8">
            <div className="space-y-3 border-b border-ec-hairline pb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-ec bg-ec-accent-soft border border-ec-accent/30 text-ec-accent text-xs font-mono">
                <FileText className="w-3.5 h-3.5" />
                <span>User Agreement</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-ec-ink tracking-tight">
                Terms of Service
              </h1>
              <p className="text-xs text-ec-ink-3 font-mono">
                Last updated: December 2026 • Version 2.4
              </p>
            </div>

            <section className="space-y-4 text-ec-ink-2 text-sm sm:text-base leading-relaxed">
              <p>
                Welcome to <strong className="text-ec-ink">EdgeCase</strong>. By accessing or using our website, applications, or verified interview question tracker, you agree to be bound by these Terms of Service.
              </p>

              <h2 className="text-xl font-bold text-ec-ink pt-4">
                1. Educational Purpose &amp; Platform Mission
              </h2>
              <p>
                EdgeCase is an educational and preparation platform designed to help students, developers, and engineers practice coding and prepare for technical interviews at technology companies. All question patterns and topic categories are compiled and categorized from publicly reported candidate experiences to assist in algorithmic mastery.
              </p>

              <h2 className="text-xl font-bold text-ec-ink pt-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-ec-medium" />
                <span>2. Trademark &amp; Fair Use Disclaimer</span>
              </h2>
              <div className="p-4 rounded-ec-md bg-ec-medium-bg border border-ec-medium/30 text-xs sm:text-sm text-ec-ink space-y-2">
                <p>
                  <strong>LeetCode</strong> is a registered trademark of LeetCode LLC. Company names, logos, and trademarks (including Google, Meta, Amazon, Apple, Microsoft, Netflix, and others) are the property of their respective trademark owners.
                </p>
                <p>
                  EdgeCase is an independent preparation platform created by independent developers and is <strong>not endorsed by, directly affiliated with, maintained, authorized, or sponsored by LeetCode LLC</strong> or any of the technology companies listed on the platform. All references are made strictly for identification and fair-use educational guidance.
                </p>
              </div>

              <h2 className="text-xl font-bold text-ec-ink pt-4">
                3. User Accounts &amp; Conduct
              </h2>
              <p>
                You are responsible for maintaining the confidentiality of your account credentials. You agree not to abuse, reverse engineer, or launch automated scraping against our application servers.
              </p>

              <h2 className="text-xl font-bold text-ec-ink pt-4">
                4. Third-Party Services &amp; Advertising
              </h2>
              <p>
                Our platform displays third-party advertisements served by Google AdSense to support the free tier. We are not responsible for the content, privacy practices, or products of external advertiser websites.
              </p>

              <h2 className="text-xl font-bold text-ec-ink pt-4">
                5. Contact &amp; Governance
              </h2>
              <p>
                For questions regarding these Terms, contact our team at{' '}
                <a href="mailto:legal@cheatcode.dev" className="text-ec-accent font-mono hover:underline">legal@cheatcode.dev</a>{' '}
                or visit our <a href="/contact" className="text-ec-accent hover:underline">Contact Page</a>.
              </p>
            </section>
          </article>
        )}

        {/* Footer Navigation */}
        <footer className="pt-6 border-t border-ec-hairline flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ec-ink-3">
          <p>© 2026 EdgeCase. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="/about" className="hover:text-ec-ink transition-colors">About</a>
            <span>·</span>
            <a href="/contact" className="hover:text-ec-ink transition-colors">Contact</a>
            <span>·</span>
            <a href="/privacy" className="hover:text-ec-ink transition-colors">Privacy</a>
            <span>·</span>
            <a href="/terms" className="hover:text-ec-ink transition-colors">Terms</a>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default LegalPage;
