import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings,
  User,
  Crown,
  Download,
  Upload,
  FileSpreadsheet,
  Trash2,
  Save,
  CheckCircle2,
  AlertTriangle,
  LogOut,
  Target,
  Sparkles,
  ShieldCheck,
  Building2,
  Calendar,
  Code,
  ExternalLink,
  Dices,
  Ticket,
  Camera,
  Loader2,
} from 'lucide-react';
import { Question, UserStoreState } from '../types';
import { useAuth } from '../context/AuthContext';
import { useThemeAccent, ThemeMode } from '../context/ThemeAccentContext';
import { exportBackupJSON, exportQuestionsCSV } from '../services/storage';
import { sounds } from '../utils/sound';
import { paymentApi } from '../api/paymentApi';
import { openGoogleConsentSettings } from '../utils/consent';
import { getRollAnimationEnabled, setRollAnimationEnabled } from '../utils/filterStorage';

interface SettingsPageProps {
  store: UserStoreState;
  questions: Question[];
  onImportBackup: (imported: UserStoreState) => void;
  onResetProgress: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  store,
  questions,
  onImportBackup,
  onResetProgress,
}) => {
  const navigate = useNavigate();
  const { user, isPro, isAuthenticated, updateProfile, refreshSession, logout, setShowSubscriptionModal } = useAuth();
  const { themeMode, setThemeMode } = useThemeAccent();

  const [name, setName] = useState(user.name || '');
  const [targetCompany, setTargetCompany] = useState(user.targetCompany || 'google');
  const [dailyTarget, setDailyTarget] = useState(user.dailyTarget || store.dailyGoal || 3);
  const [leetcodeUsername, setLeetcodeUsername] = useState(user.leetcodeUsername || '');
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || '');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [showAvatarUrlInput, setShowAvatarUrlInput] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isOpeningPortal, setIsOpeningPortal] = useState(false);
  const [rollAnimationEnabled, setRollAnimationState] = useState<boolean>(() => getRollAnimationEnabled());

  const [vipCode, setVipCode] = useState('');
  const [isRedeemingVip, setIsRedeemingVip] = useState(false);
  const [vipRedeemMessage, setVipRedeemMessage] = useState<string | null>(null);
  const [vipRedeemError, setVipRedeemError] = useState<string | null>(null);

  const handleRedeemVipCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vipCode.trim()) return;
    setIsRedeemingVip(true);
    setVipRedeemError(null);
    setVipRedeemMessage(null);
    sounds.playClick();

    try {
      const res = await paymentApi.redeemVipCode(vipCode.trim());
      if (res.success) {
        sounds.playSuccess();
        setVipRedeemMessage(res.message || '🎉 VIP Lifetime Pass activated!');
        setVipCode('');
        await refreshSession();
      } else {
        setVipRedeemError(res.message || 'Failed to redeem code.');
      }
    } catch (err: any) {
      setVipRedeemError(err?.response?.data?.error || err?.message || 'Invalid or expired VIP code.');
    } finally {
      setIsRedeemingVip(false);
    }
  };

  const handleOpenStripePortal = async () => {
    setIsOpeningPortal(true);
    sounds.playClick();
    try {
      const res = await paymentApi.createPortalSession();
      if (res?.url) {
        window.location.href = res.url;
      }
    } catch (err) {
      console.error('Failed to open Stripe portal:', err);
    } finally {
      setIsOpeningPortal(false);
    }
  };

  useEffect(() => {
    setName(user.name || '');
    setTargetCompany(user.targetCompany || 'google');
    setDailyTarget(user.dailyTarget || store.dailyGoal || 3);
    setLeetcodeUsername(user.leetcodeUsername || '');
    setAvatarUrl(user.avatarUrl || '');
  }, [user]);

  const cloudinaryCloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined;
  const cloudinaryUploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined;
  const isCloudinaryConfigured = Boolean(cloudinaryCloudName && cloudinaryUploadPreset);

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setAvatarError('Please choose a valid image file (PNG, JPG, or WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('Image must be smaller than 5 MB.');
      return;
    }

    if (!isCloudinaryConfigured) {
      setShowAvatarUrlInput(true);
      setAvatarError(
        'Cloudinary is not configured yet. Add VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in your env, or paste an image URL below.'
      );
      return;
    }

    setIsUploadingAvatar(true);
    setAvatarError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', cloudinaryUploadPreset!);
      formData.append('folder', 'edgecase-avatars');

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudinaryCloudName}/image/upload`,
        { method: 'POST', body: formData }
      );
      if (!res.ok) {
        throw new Error('Cloudinary upload failed. Check your unsigned upload preset.');
      }
      const data = await res.json();
      const uploadedUrl = data.secure_url as string;
      if (!uploadedUrl) throw new Error('No image URL returned from Cloudinary.');

      setAvatarUrl(uploadedUrl);
      await updateProfile({ avatarUrl: uploadedUrl });
      sounds.playSuccess();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      setAvatarError(err?.message || 'Failed to upload image.');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setAvatarError(null);
    setAvatarUrl('');
    try {
      await updateProfile({ avatarUrl: '' });
      sounds.playClick();
    } catch {
      setAvatarError('Failed to remove avatar.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSavedSuccess(false);

    try {
      await updateProfile({
        name,
        targetCompany,
        dailyTarget: Number(dailyTarget),
        leetcodeUsername: leetcodeUsername.trim() || undefined,
        avatarUrl: avatarUrl.trim(),
      });
      sounds.playSuccess();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      alert('Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.progress) {
          onImportBackup(parsed);
          sounds.playSuccess();
          alert('Progress snapshot successfully imported!');
        } else {
          alert('Invalid backup format: missing progress state.');
        }
      } catch (err) {
        alert('Invalid JSON file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all progress? This action cannot be undone.')) {
      onResetProgress();
      sounds.playClick();
      alert('Progress has been reset.');
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6 sm:space-y-8 text-ec-ink font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-ec-hairline pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-ec-sunken/50 border border-ec-hairline text-[11px] font-medium text-textSecondary tracking-wider uppercase">
            <Settings className="w-3 h-3 text-primary" />
            <span>Settings & Preferences</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ec-ink tracking-tight mt-1 font-sans">
            Account & Data Configuration
          </h1>
          <p className="text-xs sm:text-sm text-textSecondary mt-1">
            Manage your developer profile, target interview companies, daily goals, and data backups.
          </p>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-xl bg-primary/10 border border-primary/30 text-primary text-xs flex items-center gap-2.5 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
          <span>Profile configuration successfully saved!</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Column: Profile & Account Settings (7 cols) */}
        <div className="md:col-span-7 space-y-6">
          
          {/* Profile Form Card */}
          <div className="rounded-2xl border border-ec-hairline bg-ec-panel p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-ec-hairline pb-3">
              <span className="text-sm font-semibold text-ec-ink flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                <span>User Profile</span>
              </span>
              <span className="text-xs font-mono text-textMuted uppercase">
                {isAuthenticated ? user.tier : 'Guest'}
              </span>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              {/* Profile Picture (DP) Uploader — Cloudinary or direct URL */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-ec-hairline">
                <div className="relative w-16 h-16 shrink-0">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={name || user.name}
                      className="w-16 h-16 rounded-full object-cover border border-ec-hairline-strong"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-ec-contrast text-ec-on-contrast font-mono font-bold text-lg flex items-center justify-center border border-ec-contrast-border">
                      {(name || user.name || 'EC').slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <label
                    className={`absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-ec-accent hover:bg-ec-accent-hover text-ec-on-accent flex items-center justify-center border-2 border-ec-panel cursor-pointer transition-colors ${
                      isUploadingAvatar ? 'opacity-60 pointer-events-none' : ''
                    }`}
                    title="Upload profile picture"
                  >
                    {isUploadingAvatar ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Camera className="w-3.5 h-3.5" />
                    )}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleAvatarFileChange}
                      className="hidden"
                      disabled={isUploadingAvatar}
                    />
                  </label>
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center flex-wrap gap-2">
                    <label className="px-3 py-1.5 rounded-ec bg-ec-sunken hover:bg-ec-hairline text-ec-ink text-xs font-semibold cursor-pointer transition-colors">
                      {isUploadingAvatar ? 'Uploading...' : 'Upload Photo'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={handleAvatarFileChange}
                        className="hidden"
                        disabled={isUploadingAvatar}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowAvatarUrlInput((prev) => !prev)}
                      className="px-2.5 py-1.5 rounded-ec text-xs text-ec-ink-2 hover:text-ec-ink hover:bg-ec-sunken transition-colors cursor-pointer"
                    >
                      {showAvatarUrlInput ? 'Hide URL' : 'Paste URL'}
                    </button>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        className="px-2.5 py-1.5 rounded-ec text-xs text-ec-hard hover:bg-ec-hard-bg transition-colors cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-ec-ink-3 font-sans">
                    {isCloudinaryConfigured
                      ? 'PNG, JPG, or WebP up to 5 MB · hosted via Cloudinary'
                      : 'Add Cloudinary env vars for direct upload, or paste any image URL.'}
                  </p>
                  {avatarError && (
                    <p className="text-[11px] text-ec-hard font-medium">{avatarError}</p>
                  )}
                  {showAvatarUrlInput && (
                    <input
                      type="url"
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      placeholder="https://res.cloudinary.com/.../avatar.jpg"
                      className="w-full px-3 py-1.5 rounded-ec bg-ec-sunken border border-ec-hairline focus:border-ec-accent text-xs text-ec-ink outline-none font-mono"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs text-textSecondary mb-1.5 font-medium">
                  Display Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ec-panel border border-ec-hairline focus:border-primary text-xs text-ec-ink outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs text-textSecondary mb-1.5 font-medium">
                  Email Address
                </label>
                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ec-panel border border-ec-hairline text-xs text-textMuted cursor-not-allowed"
                />
                <span className="text-[11px] text-textMuted mt-1 block">
                  Email is linked to your authentication account.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-textSecondary mb-1.5 font-medium flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-primary" />
                    <span>Target Company</span>
                  </label>
                  <select
                    value={targetCompany}
                    onChange={(e) => setTargetCompany(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-ec-panel border border-ec-hairline focus:border-primary text-xs text-ec-ink outline-none transition-colors cursor-pointer capitalize"
                  >
                    <option value="google">Google</option>
                    <option value="meta">Meta</option>
                    <option value="amazon">Amazon</option>
                    <option value="microsoft">Microsoft</option>
                    <option value="uber">Uber</option>
                    <option value="apple">Apple</option>
                    <option value="netflix">Netflix</option>
                    <option value="bloomberg">Bloomberg</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-textSecondary mb-1.5 font-medium flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-primary" />
                    <span>Daily Goal (Questions)</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={dailyTarget}
                    onChange={(e) => setDailyTarget(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-ec-panel border border-ec-hairline focus:border-primary text-xs text-ec-ink outline-none transition-colors font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-textSecondary mb-1.5 font-medium flex items-center gap-1.5">
                  <Code className="w-3.5 h-3.5 text-primary" />
                  <span>LeetCode Profile Username (Cloud Synced)</span>
                </label>
                <input
                  type="text"
                  value={leetcodeUsername}
                  onChange={(e) => setLeetcodeUsername(e.target.value)}
                  placeholder="e.g. tour_guide"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ec-panel border border-ec-hairline focus:border-primary text-xs text-ec-ink outline-none transition-colors font-mono"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-primary hover:bg-ec-accent text-ec-on-accent text-xs font-semibold shadow-md shadow-primary/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 font-sans"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSaving ? 'Saving Changes...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Appearance: Swiss Lab Surface Register */}
          <div className="rounded-ec-md border border-ec-hairline bg-ec-panel p-6 space-y-4">
            <div className="border-b border-ec-hairline pb-3">
              <span className="text-sm font-semibold text-ec-ink">
                Appearance
              </span>
              <p className="text-xs text-ec-ink-2 mt-0.5">
                One shared component system across three glare-free surface registers.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {([
                { mode: 'stone' as ThemeMode, label: 'Warm Stone', sub: 'Mid-tone light', bg: '#D6CFC2', panel: '#E1DBD0', ink: '#151310' },
                { mode: 'taupe' as ThemeMode, label: 'Warm Taupe', sub: 'Moodier desk', bg: '#C4BCB0', panel: '#D2CBBF', ink: '#14120F' },
                { mode: 'dark' as ThemeMode, label: 'Anodized Dark', sub: 'Warm charcoal', bg: '#161412', panel: '#1F1C19', ink: '#ECE6DC' },
              ]).map((opt) => {
                const active = themeMode === opt.mode;
                return (
                  <button
                    key={opt.mode}
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setThemeMode(opt.mode);
                    }}
                    className={`p-3 rounded-ec text-left border transition-all cursor-pointer ${
                      active
                        ? 'border-ec-accent bg-ec-accent-soft'
                        : 'border-ec-hairline bg-ec-sunken/40 hover:border-ec-hairline-strong'
                    }`}
                  >
                    <div
                      className="h-10 rounded-[3px] border border-black/15 mb-2.5 flex items-end p-1.5 gap-1"
                      style={{ backgroundColor: opt.bg }}
                    >
                      <span className="h-full w-4 rounded-[2px]" style={{ backgroundColor: opt.panel }} />
                      <span className="h-3 flex-1 rounded-[2px]" style={{ backgroundColor: opt.ink }} />
                      <span className="h-3 w-3 rounded-[2px] bg-ec-accent" />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-ec-ink">{opt.label}</span>
                      {active && <span className="w-2 h-2 rounded-full bg-ec-accent" />}
                    </div>
                    <p className="font-mono text-[10px] text-ec-ink-3 mt-0.5">{opt.sub}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Account Tier & Subscription Card */}
          <div className="rounded-2xl border border-ec-hairline bg-ec-panel p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-ec-hairline pb-3">
              <span className="text-sm font-semibold text-ec-ink flex items-center gap-2">
                <Crown className="w-4 h-4 text-primary" />
                <span>Subscription &amp; Billing</span>
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                  isPro
                    ? 'bg-ec-accent text-ec-on-accent'
                    : 'bg-ec-sunken/50 text-textSecondary border border-ec-hairline'
                }`}
              >
                {isPro ? 'Pro Member' : 'Free Tier'}
              </span>
            </div>

            <p className="text-xs text-textSecondary leading-relaxed">
              {isPro
                ? 'Your account has full Pro access to all 659 companies, unlimited mock interviews, and spaced repetition analytics.'
                : 'Free tier includes verified questions, company tagging, and local progress tracking.'}
            </p>

            {isPro ? (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleOpenStripePortal}
                  disabled={isOpeningPortal}
                  className="px-4 py-2.5 rounded-xl bg-ec-sunken/50 hover:bg-ec-sunken text-ec-ink text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer border border-ec-hairline"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-primary" />
                  <span>{isOpeningPortal ? 'Connecting to Stripe...' : 'Manage Subscription (Stripe Portal)'}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-3 rounded-xl bg-ec-sunken/50 border border-ec-hairline">
                    <span className="text-[10px] font-bold text-primary uppercase">Offer 1: Annual Special</span>
                    <p className="text-base font-bold text-ec-ink font-mono mt-0.5">₹2,000</p>
                    <p className="text-[11px] text-ec-ink-2">1st full year, then ₹299/mo</p>
                  </div>
                  <div className="p-3 rounded-xl bg-ec-sunken/50 border border-ec-hairline">
                    <span className="text-[10px] font-bold text-ec-ink-2 uppercase">Offer 2: Monthly</span>
                    <p className="text-base font-bold text-ec-ink font-mono mt-0.5">₹299</p>
                    <p className="text-[11px] text-ec-ink-2">per month, cancel anytime</p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    sounds.playClick();
                    setShowSubscriptionModal(true);
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-primary hover:bg-ec-accent text-ec-on-accent text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer font-sans shadow-md shadow-primary/20"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Upgrade to Pro via Stripe</span>
                </button>
              </div>
            )}

            {/* VIP / Friend Pass Promo Code */}
            <div className="pt-3 border-t border-ec-hairline space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-ec-ink">
                <Ticket className="w-3.5 h-3.5 text-ec-medium" />
                <span>Redeem VIP / Friend Pass</span>
              </div>
              <p className="text-[11px] text-textSecondary">
                Have a VIP promo code or friend pass? Enter it below to unlock Pro access for free.
              </p>

              {vipRedeemMessage && (
                <div className="p-3 rounded-xl bg-ec-easy-bg border border-ec-easy/30 text-ec-easy text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{vipRedeemMessage}</span>
                </div>
              )}

              {vipRedeemError && (
                <div className="p-3 rounded-xl bg-ec-hard-bg border border-ec-hard/30 text-ec-hard text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{vipRedeemError}</span>
                </div>
              )}

              <form onSubmit={handleRedeemVipCode} className="flex gap-2">
                <input
                  type="text"
                  value={vipCode}
                  onChange={(e) => setVipCode(e.target.value)}
                  placeholder="e.g. CHEATCODE_VIP_2026"
                  className="flex-1 px-3 py-2 rounded-xl bg-ec-panel border border-ec-hairline focus:border-amber-400 text-xs text-ec-ink uppercase font-mono tracking-wider outline-none placeholder:normal-case placeholder:font-sans placeholder:tracking-normal"
                />
                <button
                  type="submit"
                  disabled={isRedeemingVip || !vipCode.trim()}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-bold transition-all disabled:opacity-50 cursor-pointer shrink-0"
                >
                  {isRedeemingVip ? 'Redeeming...' : 'Redeem Pass'}
                </button>
              </form>
            </div>
          </div>

          {/* App & Question Experience Preferences Card */}
          <div className="rounded-2xl border border-ec-hairline bg-ec-panel p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-ec-hairline pb-3">
              <span className="text-sm font-semibold text-ec-ink flex items-center gap-2">
                <Dices className="w-4 h-4 text-primary" />
                <span>Question Experience &amp; Animation</span>
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-ec-panel border border-ec-hairline">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-ec-ink">Random Question Roll Animation</p>
                <p className="text-[11px] text-ec-ink-2 leading-relaxed">
                  Display an animated spinning reel and celebration when rolling a random question from filters.
                </p>
              </div>

              {/* iOS-style Smooth Switch */}
              <button
                type="button"
                role="switch"
                aria-checked={rollAnimationEnabled}
                onClick={() => {
                  sounds.playClick();
                  const next = !rollAnimationEnabled;
                  setRollAnimationState(next);
                  setRollAnimationEnabled(next);
                }}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  rollAnimationEnabled ? 'bg-primary' : 'bg-ec-sunken'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    rollAnimationEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Data Management & Backups (5 cols) */}
        <div className="md:col-span-5 space-y-6">
          
          {/* Data Backup & Export Card */}
          <div className="rounded-2xl border border-ec-hairline bg-ec-panel p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-ec-hairline pb-3">
              <span className="text-sm font-semibold text-ec-ink flex items-center gap-2">
                <Download className="w-4 h-4 text-primary" />
                <span>Backup &amp; Export</span>
              </span>
              <span className="text-xs text-textMuted font-mono">Private</span>
            </div>

            <p className="text-xs text-textSecondary leading-relaxed">
              All progress is securely stored in your local browser. Export regular snapshots to protect your study streak.
            </p>

            <div className="space-y-3">
              {/* JSON Backup Download */}
              <button
                onClick={() => {
                  sounds.playClick();
                  exportBackupJSON(store);
                }}
                className="w-full flex items-center justify-between p-3.5 rounded-xl bg-ec-panel hover:bg-ec-panel border border-ec-hairline hover:border-primary/40 text-xs text-ec-ink transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <Download className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
                  <div className="text-left">
                    <span className="font-semibold block text-ec-ink">Download JSON Backup</span>
                    <span className="text-[11px] text-textMuted">Save complete progress snapshot</span>
                  </div>
                </div>
              </button>

              {/* JSON Restore */}
              <label className="w-full flex items-center justify-between p-3.5 rounded-xl bg-ec-panel hover:bg-ec-panel border border-ec-hairline hover:border-primary/40 text-xs text-ec-ink transition-all cursor-pointer group">
                <div className="flex items-center gap-3">
                  <Upload className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
                  <div className="text-left">
                    <span className="font-semibold block text-ec-ink">Restore from JSON</span>
                    <span className="text-[11px] text-textMuted">Import previously saved snapshot</span>
                  </div>
                </div>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </label>

              {/* CSV Export */}
              <button
                onClick={() => {
                  sounds.playClick();
                  exportQuestionsCSV(questions, store.progress, store.selectedCompany || 'google');
                }}
                className="w-full flex items-center justify-between p-3.5 rounded-xl bg-ec-panel hover:bg-ec-panel border border-ec-hairline hover:border-primary/40 text-xs text-ec-ink transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <FileSpreadsheet className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
                  <div className="text-left">
                    <span className="font-semibold block text-ec-ink">Export Questions CSV</span>
                    <span className="text-[11px] text-textMuted">Spreadsheet with notes &amp; status</span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Privacy & Cookie Preferences (GDPR / Google CMP) */}
          <div className="rounded-2xl border border-ec-hairline bg-ec-panel p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-ec-hairline pb-3">
              <span className="text-sm font-semibold text-ec-ink flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary" />
                <span>Privacy &amp; Cookie Preferences</span>
              </span>
            </div>
            <p className="text-xs text-textSecondary leading-relaxed">
              If you are visiting from the European Economic Area (EEA), United Kingdom, or Switzerland, you can review and update your consent choices for personalized advertising and cookies at any time via our Google-certified CMP.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  openGoogleConsentSettings();
                }}
                className="px-4 py-2 rounded-xl bg-ec-panel hover:bg-ec-panel border border-ec-hairline hover:border-primary/40 text-xs font-semibold text-ec-ink transition-all cursor-pointer"
              >
                Manage Cookie Choices
              </button>
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  navigate('/privacy');
                }}
                className="px-4 py-2 rounded-xl bg-transparent hover:bg-ec-sunken/50 text-xs text-textSecondary hover:text-ec-ink transition-colors cursor-pointer"
              >
                View Privacy Policy
              </button>
            </div>
          </div>

          {/* Danger Zone: Reset & Sign Out */}
          <div className="rounded-2xl border border-ec-hard/30 bg-ec-panel p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-rose-500/10 pb-3">
              <span className="text-sm font-semibold text-ec-hard flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-ec-hard" />
                <span>Danger Zone</span>
              </span>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleReset}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-ec-hard-bg hover:bg-ec-hard-bg border border-ec-hard/30 text-xs text-ec-hard transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="font-semibold">Reset All Progress Data</span>
                </div>
              </button>

              <button
                onClick={() => {
                  sounds.playClick();
                  logout();
                  navigate('/');
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-ec-sunken/50 hover:bg-ec-sunken/50 border border-ec-hairline text-xs text-textSecondary hover:text-ec-ink transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="font-semibold">Sign Out of Account</span>
                </div>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
