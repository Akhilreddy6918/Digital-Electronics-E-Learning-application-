import React, { useState } from 'react';
import {
  Cpu,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  User,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  Zap,
  TrendingUp,
  Loader2,
  ShieldCheck,
  Sun,
  Moon,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';
import { useLearning } from '../contexts/LearningContext';
import { useTheme } from '../contexts/ThemeContext';

type AuthTab = 'login' | 'register';

function detectIdentifierKind(value: string): 'email' | 'mobile' | 'unknown' {
  const trimmed = value.trim();
  if (!trimmed) return 'unknown';
  if (trimmed.includes('@')) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed) ? 'email' : 'unknown';
  }
  const stripped = trimmed.replace(/[\s\-().]/g, '');
  if (/^\+?[0-9]{10,15}$/.test(stripped)) {
    return 'mobile';
  }
  return 'unknown';
}

export const AuthGateScreen: React.FC = () => {
  const {
    loginWithCredentials,
    registerWithCredentials,
    signInWithGoogle,
    authBusy,
    authError,
    authErrorKind,
    firebaseConsoleAuthUrl,
    clearAuthError,
  } = useLearning();
  const { isDark, toggleTheme } = useTheme();

  const [tab, setTab] = useState<AuthTab>('login');
  const [displayName, setDisplayName] = useState<string>('');
  const [identifier, setIdentifier] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [branch, setBranch] = useState<string>('B.Tech ECE');
  const [targetExam, setTargetExam] = useState<string>('JNTUH R22');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [domainCopied, setDomainCopied] = useState<boolean>(false);

  const detectedKind = detectIdentifierKind(identifier);
  const activeError = localError || authError;
  const currentHost =
    typeof window !== 'undefined' ? window.location.hostname : '';
  const hasBrowserHistory =
    typeof window !== 'undefined' && window.history.length > 1;
  const canGoBackOnAuth = tab === 'register' || Boolean(activeError) || hasBrowserHistory;

  const switchTab = (next: AuthTab) => {
    setTab(next);
    setLocalError(null);
    clearAuthError();
  };

  const handleAuthBack = () => {
    if (tab === 'register') {
      switchTab('login');
      return;
    }
    if (activeError) {
      setLocalError(null);
      clearAuthError();
      return;
    }
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
    }
  };

  const handleCopyDomain = () => {
    if (!currentHost || !navigator.clipboard) return;
    void navigator.clipboard.writeText(currentHost);
    setDomainCopied(true);
    setTimeout(() => setDomainCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearAuthError();

    if (detectedKind === 'unknown') {
      setLocalError(
        'Enter a valid email address (e.g. name@college.edu) or 10-digit mobile number.'
      );
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    if (tab === 'register') {
      if (displayName.trim().length < 2) {
        setLocalError('Please enter your full name (at least 2 characters).');
        return;
      }
      if (password !== confirmPassword) {
        setLocalError('Passwords do not match. Please re-enter carefully.');
        return;
      }
      await registerWithCredentials({
        displayName: displayName.trim(),
        identifier: identifier.trim(),
        password,
        branch: branch.trim() || 'B.Tech ECE',
        targetExam: targetExam.trim() || 'JNTUH R22',
      });
    } else {
      await loginWithCredentials({
        identifier: identifier.trim(),
        password,
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 flex flex-col justify-between font-sans relative overflow-x-hidden transition-colors duration-200">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.08),transparent_55%)] dark:bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.16),transparent_55%)] pointer-events-none" />

      {/* Top Brand Header with Top-Left Back Button & Dark Mode Toggle */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md relative z-10 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 whitespace-nowrap min-w-0">
            <button
              type="button"
              onClick={handleAuthBack}
              disabled={!canGoBackOnAuth}
              aria-label="Go back"
              title={
                tab === 'register'
                  ? 'Back to Sign In'
                  : activeError
                  ? 'Clear notice'
                  : hasBrowserHistory
                  ? 'Go back to previous page'
                  : 'At Sign In screen'
              }
              className={`inline-flex items-center gap-1.5 px-2.5 h-9 rounded-lg border text-xs font-bold transition-colors shrink-0 ${
                canGoBackOnAuth
                  ? 'bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 hover:text-blue-700 dark:hover:text-blue-400 border-slate-300 dark:border-slate-700 cursor-pointer'
                  : 'bg-slate-50 dark:bg-slate-900 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-slate-800 cursor-default'
              }`}
            >
              <ArrowLeft className="w-4 h-4 stroke-[2.25]" />
              <span className="hidden sm:inline">Back</span>
            </button>

            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 truncate">
              Digital Electronics
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden md:inline-block text-xs text-blue-700 dark:text-blue-400 font-mono font-semibold">
              Student Learning Workspace
            </span>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-blue-600" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Content */}
      <main className="flex-1 flex items-center py-8 sm:py-10 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Value Proposition */}
          <section className="lg:col-span-6 flex flex-col justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 sm:p-10 shadow-sm">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-blue-700 dark:text-blue-400 font-semibold">
                <span>JNTUH R18 &amp; R22 Curriculum</span>
                <span aria-hidden="true">·</span>
                <span>Units 1 to 5</span>
                <span aria-hidden="true">·</span>
                <span>Saved Process Tracking</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight leading-tight text-balance">
                Sign in to track your Digital Electronics mastery and learn with your AI Helper.
              </h1>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                Every handwritten note page, circuit simulation test, video lecture, and chapter quiz score is automatically saved to your account so you can resume right where you left off.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      Authentic 5-Unit HandWritten Notes &amp; 228 Lectures
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                      Read original PDF notes unit by unit, practice past exam papers (2020–2024), and watch linked lectures.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/30 flex items-center justify-center text-blue-700 dark:text-blue-400 shrink-0">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      Interactive Logic Gate, Flip-Flop &amp; Counter Simulator
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                      Toggle binary inputs and clock pulses in real time and observe truth tables, live waveforms, and IEEE schematics.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      Saved Progress &amp; Always-On AI Helper Bitmoji
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                      Tap your personal AI Bitmoji mascot at any screen while studying to clarify doubts immediately.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                Credentials are validated on every login before unlocking your workspace.
              </span>
            </div>
          </section>

          {/* Right Column: Email / Mobile Login & Create Account Form */}
          <section className="lg:col-span-6 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-sm flex flex-col justify-center">
            {/* Segmented Switch: Sign In vs Create Account */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => switchTab('login')}
                className={`flex-1 py-2.5 px-4 text-xs sm:text-sm font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'login'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchTab('register')}
                className={`flex-1 py-2.5 px-4 text-xs sm:text-sm font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'register'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="mb-5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                {tab === 'login' ? 'Validate your credentials' : 'Create your student account'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                {tab === 'login'
                  ? 'Sign in with your registered email address or mobile number to restore your saved study progress.'
                  : 'Register using your email address or mobile number to save progress, quiz scores, and alerts.'}
              </p>
            </div>

            {activeError && (
              <div
                role="alert"
                className="mb-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/35 text-xs text-rose-800 dark:text-rose-200 space-y-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <span className="font-medium leading-relaxed">{activeError}</span>
                </div>

                {!localError && authErrorKind === 'unauthorized-domain' && (
                  <div className="pl-6 space-y-2 pt-0.5">
                    <p className="text-[11px] text-rose-700 dark:text-rose-300 leading-relaxed">
                      External domains must be allowlisted in Firebase Console or paired with{' '}
                      <code className="font-mono font-semibold">VITE_GOOGLE_CLIENT_ID</code> on Vercel.
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {currentHost && (
                        <button
                          type="button"
                          onClick={handleCopyDomain}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-rose-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-mono text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                        >
                          {domainCopied ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span>Copied {currentHost}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 text-blue-600" />
                              <span>Copy Domain: {currentHost}</span>
                            </>
                          )}
                        </button>
                      )}

                      <a
                        href={firebaseConsoleAuthUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-blue-200 dark:border-slate-700 text-blue-700 dark:text-blue-400 text-[11px] font-bold hover:bg-blue-50 dark:hover:bg-slate-700"
                      >
                        <span>Firebase Authorized Domains</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>

                      {tab === 'login' && (
                        <button
                          type="button"
                          onClick={() => switchTab('register')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold cursor-pointer"
                        >
                          <span>Create Account with Email Instead</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {!localError && authErrorKind === 'not-found' && tab === 'login' && (
                  <div className="pl-6 pt-0.5">
                    <button
                      type="button"
                      onClick={() => switchTab('register')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold cursor-pointer"
                    >
                      <span>Create Account Now with this {detectedKind === 'mobile' ? 'Mobile' : 'Email'}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {tab === 'register' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={e => setDisplayName(e.target.value)}
                      placeholder="e.g. Ananya Sharma"
                      maxLength={100}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400"
                    />
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Email Address or Mobile Number
                  </label>
                  {identifier.trim().length > 0 && (
                    <span
                      className={`text-[11px] font-semibold flex items-center gap-1 ${
                        detectedKind === 'unknown'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {detectedKind === 'email' && (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Email format</span>
                        </>
                      )}
                      {detectedKind === 'mobile' && (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mobile format</span>
                        </>
                      )}
                      {detectedKind === 'unknown' && <span>Enter valid email or 10-digit mobile</span>}
                    </span>
                  )}
                </div>
                <div className="relative">
                  {detectedKind === 'mobile' ? (
                    <Phone className="w-4 h-4 text-blue-600 dark:text-blue-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  ) : (
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  )}
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={e => setIdentifier(e.target.value)}
                    placeholder="student@college.edu or 9876543210"
                    maxLength={254}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={tab === 'register' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={tab === 'register' ? 'Minimum 6 characters' : 'Enter your password'}
                    minLength={6}
                    maxLength={128}
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {tab === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        minLength={6}
                        maxLength={128}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Branch
                      </label>
                      <input
                        type="text"
                        value={branch}
                        onChange={e => setBranch(e.target.value)}
                        placeholder="e.g. B.Tech ECE"
                        maxLength={60}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 focus:outline-none text-xs text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Target Syllabus
                      </label>
                      <input
                        type="text"
                        value={targetExam}
                        onChange={e => setTargetExam(e.target.value)}
                        placeholder="e.g. JNTUH R22"
                        maxLength={60}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 focus:outline-none text-xs text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
              >
                {authBusy ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{tab === 'login' ? 'Validating Credentials...' : 'Creating Account...'}</span>
                  </>
                ) : (
                  <>
                    <span>{tab === 'login' ? 'Sign In & Load Saved Progress' : 'Create Account & Start Learning'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Divider & Google Sign-In Option */}
            <div className="my-5 flex items-center gap-3">
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Or continue with Google</span>
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
            </div>

            <button
              type="button"
              disabled={authBusy}
              onClick={() => void signInWithGoogle()}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-60 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>Continue with Google Account</span>
            </button>
          </section>
        </div>
      </main>
    </div>
  );
};
