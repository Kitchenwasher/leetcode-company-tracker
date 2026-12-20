import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/authApi';
import {
  X, Mail, Lock, User as UserIcon, ArrowRight,
  Globe, Code2, AlertCircle, Info, Eye, EyeOff
} from 'lucide-react';
import { sounds } from '../utils/sound';
import { BrandMark } from './ui/BrandMark';
import { SegmentedTabs } from './ui/SegmentedTabs';
import { Button } from './ui/Button';

interface AuthModalProps {
  onSuccess?: () => void;
}

declare global {
  interface Window {
    google?: any;
  }
}

export const AuthModal: React.FC<AuthModalProps> = ({ onSuccess }) => {
  const {
    showAuthModal,
    setShowAuthModal,
    login,
    signup,
    loginWithGoogle,
    authError,
    setAuthError,
  } = useAuth();

  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [leetcodeUsername, setLeetcodeUsername] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [targetCompany, setTargetCompany] = useState('google');
  const [localError, setLocalError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [googleClientId, setGoogleClientId] = useState<string | null>(null);
  const [isGithubConfigured, setIsGithubConfigured] = useState(false);
  const googleButtonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showAuthModal) return;

    authApi
      .getOAuthConfig()
      .then((cfg) => {
        setGoogleClientId(cfg.googleClientId);
        setIsGithubConfigured(cfg.githubConfigured);
      })
      .catch(() => {
        const viteGoogleId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
        if (viteGoogleId) setGoogleClientId(viteGoogleId);
      });
  }, [showAuthModal]);

  useEffect(() => {
    if (!showAuthModal || !googleClientId) return;

    const initializeGoogleSignIn = () => {
      try {
        if (!window.google?.accounts?.id) return;

        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: async (response: any) => {
            if (response?.credential) {
              setIsSubmitting(true);
              setLocalError(null);
              try {
                await loginWithGoogle(response.credential);
                sounds.playSuccess();
                setShowAuthModal(false);
                onSuccess?.();
              } catch (err: any) {
                setLocalError(err.message || 'Google authentication failed.');
              } finally {
                setIsSubmitting(false);
              }
            }
          },
        });

        if (googleButtonRef.current) {
          googleButtonRef.current.innerHTML = '';
          const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
          window.google.accounts.id.renderButton(googleButtonRef.current, {
            theme: isDark ? 'filled_black' : 'outline',
            size: 'large',
            text: 'continue_with',
            shape: 'rectangular',
            width: 320,
          });
        }
      } catch (err) {
        console.error('Failed to init Google Identity Services:', err);
      }
    };

    if (window.google?.accounts?.id) {
      initializeGoogleSignIn();
      return;
    }

    const existingScript = document.getElementById('google-gsi-client');
    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'google-gsi-client';
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => initializeGoogleSignIn();
      document.body.appendChild(script);
    } else {
      existingScript.onload = () => initializeGoogleSignIn();
    }
  }, [showAuthModal, googleClientId]);

  const handleClose = () => {
    setLocalError(null);
    setAuthError(null);
    setInfoMessage(null);
    setShowAuthModal(false);
  };

  useEffect(() => {
    if (!showAuthModal) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showAuthModal]);

  if (!showAuthModal) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setInfoMessage(null);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      setLocalError('Please enter a valid email address.');
      return;
    }

    if (tab === 'signup' && !name.trim()) {
      setLocalError('Please enter your full name.');
      return;
    }

    if (password.length < 8) {
      setLocalError('Password must be at least 8 characters long.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (tab === 'signin') {
        await login(email.trim(), password);
      } else {
        await signup(
          name.trim(),
          email.trim(),
          password,
          targetCompany,
          leetcodeUsername.trim() || undefined
        );
      }
      sounds.playSuccess();
      setShowAuthModal(false);
      onSuccess?.();
    } catch (err: any) {
      setLocalError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleManualClick = () => {
    if (googleClientId && window.google?.accounts?.id) {
      window.google.accounts.id.prompt();
    } else {
      setInfoMessage('Google OAuth is not configured on this server yet.');
    }
  };

  const handleGithubClick = () => {
    if (isGithubConfigured) {
      window.location.href = `https://github.com/login/oauth/authorize?client_id=${import.meta.env.VITE_GITHUB_CLIENT_ID || ''}&scope=user:email`;
    } else {
      setInfoMessage('GitHub sign-in is coming soon.');
    }
  };

  const displayError = localError || authError;

  const inputClass =
    'w-full h-10 pl-9 pr-3 bg-ec-sunken border border-ec-hairline rounded-ec text-sm text-ec-ink placeholder:text-ec-ink-3 focus:outline-none focus:border-ec-ink transition-colors font-sans';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0C0B0A]/65 animate-fade-in font-sans"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        className="relative w-full max-w-[420px] rounded-ec-md bg-ec-panel border border-ec-hairline-strong overflow-hidden"
        style={{ boxShadow: '6px 6px 0px var(--ec-shadow-ink)' }}
        role="dialog"
        aria-modal="true"
        aria-label={tab === 'signin' ? 'Sign in to EdgeCase' : 'Create EdgeCase account'}
      >
        {/* Clean Architectural Header */}
        <div className="px-6 py-4 border-b border-ec-hairline bg-ec-rail flex items-center justify-between">
          <BrandMark size="sm" />
          <button
            type="button"
            onClick={handleClose}
            className="w-7 h-7 rounded-ec flex items-center justify-center text-ec-ink-2 hover:text-ec-ink hover:bg-ec-sunken transition-colors cursor-pointer"
            aria-label="Close sign in dialog"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Heading */}
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-ec-ink tracking-[-0.025em]">
              {tab === 'signin' ? 'Welcome back' : 'Create your account'}
              <span className="font-serif italic font-normal text-ec-accent"> .</span>
            </h2>
            <p className="text-xs text-ec-ink-2">
              {tab === 'signin'
                ? 'Sync your progress, notes, and spaced-repetition queue.'
                : 'Start tracking 659 companies and 3,399 verified questions.'}
            </p>
          </div>

          {/* Shared Sliding Tab Switcher */}
          <SegmentedTabs
            layoutId="auth-modal-tabs"
            size="md"
            className="w-full grid grid-cols-2"
            value={tab}
            onChange={(next) => {
              sounds.playClick();
              setTab(next);
              setLocalError(null);
              setAuthError(null);
              setInfoMessage(null);
            }}
            items={[
              { value: 'signin', label: 'Sign in' },
              { value: 'signup', label: 'Create account' },
            ]}
          />

          {/* Alerts */}
          {displayError && (
            <div className="p-3 rounded-ec bg-ec-hard-bg border border-ec-hard/30 text-ec-hard text-xs font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{displayError}</span>
            </div>
          )}

          {infoMessage && (
            <div className="p-3 rounded-ec bg-ec-accent-soft border border-ec-accent/30 text-ec-ink text-xs flex items-start gap-2">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-ec-accent" />
              <span>{infoMessage}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {tab === 'signup' && (
              <div className="space-y-1">
                <label className="block font-mono text-[11px] uppercase tracking-[0.06em] text-ec-ink-3 font-medium">
                  Full name
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-ec-ink-3 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="block font-mono text-[11px] uppercase tracking-[0.06em] text-ec-ink-3 font-medium">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-ec-ink-3 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block font-mono text-[11px] uppercase tracking-[0.06em] text-ec-ink-3 font-medium">
                Password{tab === 'signup' ? ' · min 8 chars' : ''}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-ec-ink-3 absolute left-3 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${inputClass} pr-10 font-mono`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-2.5 p-0.5 text-ec-ink-3 hover:text-ec-ink cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {tab === 'signup' && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-mono text-[11px] uppercase tracking-[0.06em] text-ec-ink-3 font-medium">
                    Target
                  </label>
                  <select
                    value={targetCompany}
                    onChange={(e) => setTargetCompany(e.target.value)}
                    className="w-full h-10 px-3 bg-ec-sunken border border-ec-hairline rounded-ec text-xs font-medium text-ec-ink focus:outline-none focus:border-ec-ink cursor-pointer"
                  >
                    <option value="google">Google</option>
                    <option value="meta">Meta</option>
                    <option value="amazon">Amazon</option>
                    <option value="microsoft">Microsoft</option>
                    <option value="apple">Apple</option>
                    <option value="uber">Uber</option>
                    <option value="bloomberg">Bloomberg</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-mono text-[11px] uppercase tracking-[0.06em] text-ec-ink-3 font-medium">
                    LeetCode ID
                  </label>
                  <input
                    type="text"
                    value={leetcodeUsername}
                    onChange={(e) => setLeetcodeUsername(e.target.value)}
                    placeholder="Optional"
                    className="w-full h-10 px-3 bg-ec-sunken border border-ec-hairline rounded-ec text-xs text-ec-ink placeholder:text-ec-ink-3 focus:outline-none focus:border-ec-ink"
                  />
                </div>
              </div>
            )}

            <Button
              type="submit"
              variant="tactile"
              size="lg"
              disabled={isSubmitting}
              className="w-full mt-1"
            >
              <span>
                {isSubmitting
                  ? 'Please wait...'
                  : tab === 'signin'
                  ? 'Sign in'
                  : 'Create account'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center py-0.5">
            <div className="flex-1 border-t border-ec-hairline" />
            <span className="px-3 font-mono text-[10px] uppercase tracking-[0.1em] text-ec-ink-3">
              or continue with
            </span>
            <div className="flex-1 border-t border-ec-hairline" />
          </div>

          {/* OAuth */}
          <div className="space-y-2">
            {googleClientId ? (
              <div ref={googleButtonRef} className="w-full flex justify-center min-h-[40px]" />
            ) : (
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleGoogleManualClick}
                className="w-full"
                icon={<Globe className="w-4 h-4 text-ec-accent" />}
              >
                Continue with Google
              </Button>
            )}

            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleGithubClick}
              className="w-full border border-ec-hairline text-ec-ink-2 hover:text-ec-ink"
              icon={<Code2 className="w-4 h-4" />}
            >
              <span>Continue with GitHub</span>
              {!isGithubConfigured && (
                <span className="font-mono text-[9px] uppercase tracking-[0.06em] px-1.5 py-0.5 rounded-[3px] bg-ec-panel text-ec-ink-3">
                  Soon
                </span>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
