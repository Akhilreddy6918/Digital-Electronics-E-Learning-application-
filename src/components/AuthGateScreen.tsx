import React, { useState } from 'react';
import {
  Cpu,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  User,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  Zap,
  TrendingUp,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useLearning } from '../contexts/LearningContext';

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
    clearAuthError,
  } = useLearning();

  const [tab, setTab] = useState<AuthTab>('login');
  const [displayName, setDisplayName] = useState<string>('');
  const [identifier, setIdentifier] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [branch, setBranch] = useState<string>('B.Tech ECE');
  const [targetExam, setTargetExam] = useState<string>('JNTUH R22');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const detectedKind = detectIdentifierKind(identifier);
  const activeError = localError || authError;

  const switchTab = (next: AuthTab) => {
    setTab(next);
    setLocalError(null);
    clearAuthError();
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
    <div className="min-h-screen bg-[#040B1B] text-slate-100 flex flex-col justify-between font-sans relative overflow-x-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.18),transparent_50%)] pointer-events-none" />

      {/* Minimal Top Brand Header */}
      <header className="border-b border-blue-800/60 bg-[#071430]/95 backdrop-blur-md relative z-10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 whitespace-nowrap">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-sky-400 flex items-center justify-center text-white shadow-sm">
              <Cpu className="w-5 h-5" />
            </div>
            <span className="text-base font-bold tracking-tight text-white">
              Digital Electronics
            </span>
          </div>
          <span className="text-xs text-sky-300 font-mono">
            Student Learning Workspace
          </span>
        </div>
      </header>

      {/* Main Split Content (Cohesive Dark Blue on Both Sides) */}
      <main className="flex-1 flex items-center py-10 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Value Proposition */}
          <section className="lg:col-span-6 flex flex-col justify-between bg-[#0B1B3B] border border-blue-800/60 rounded-2xl p-8 sm:p-10 shadow-xl">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-sky-300 font-medium">
                <span>JNTUH R18 &amp; R22 Curriculum</span>
                <span aria-hidden="true">·</span>
                <span>Units 1 to 5</span>
                <span aria-hidden="true">·</span>
                <span>Saved Process Tracking</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight text-balance">
                Sign in to track your Digital Electronics mastery and learn with your AI Helper.
              </h1>

              <p className="text-sm sm:text-base text-blue-100/80 leading-relaxed max-w-xl">
                Every handwritten note page, circuit simulation test, video lecture, and chapter quiz score is automatically saved to your account so you can resume right where you left off.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      Authentic 5-Unit HandWritten Notes &amp; 228 Lectures
                    </h2>
                    <p className="text-xs text-blue-200/75 mt-0.5 leading-relaxed">
                      Read original PDF notes unit by unit, practice past exam papers (2020–2024), and watch linked lectures.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-300 shrink-0">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      Interactive Logic Gate &amp; Flip-Flop Simulator
                    </h2>
                    <p className="text-xs text-blue-200/75 mt-0.5 leading-relaxed">
                      Toggle binary inputs in real time and observe truth tables, waveforms, and IEEE schematics.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-500/15 border border-blue-400/30 flex items-center justify-center text-blue-300 shrink-0">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      Saved Progress &amp; Always-On AI Helper Bitmoji
                    </h2>
                    <p className="text-xs text-blue-200/75 mt-0.5 leading-relaxed">
                      Tap your personal AI Bitmoji mascot at any screen while studying to clarify doubts immediately.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-blue-800/60 flex items-center gap-2.5 text-xs text-blue-200/80">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Credentials are validated on every login before unlocking your workspace.
              </span>
            </div>
          </section>

          {/* Right Column: Dark Blue Email / Mobile Login & Create Account Form */}
          <section className="lg:col-span-6 bg-[#0B1B3B] text-slate-100 rounded-2xl border border-blue-800/70 p-6 sm:p-10 shadow-2xl flex flex-col justify-center">
            {/* Segmented Switch: Sign In vs Create Account */}
            <div className="flex items-center gap-1 p-1 bg-[#061129] border border-blue-900/70 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => switchTab('login')}
                className={`flex-1 py-2.5 px-4 text-xs sm:text-sm font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'login'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-blue-200/75 hover:text-white'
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
                    : 'text-blue-200/75 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="mb-5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                {tab === 'login' ? 'Validate your credentials' : 'Create your student account'}
              </h2>
              <p className="text-xs sm:text-sm text-blue-200/75 mt-1">
                {tab === 'login'
                  ? 'Sign in with your registered email address or mobile number to restore your saved study progress.'
                  : 'Register using your email address or mobile number to save progress, quiz scores, and alerts.'}
              </p>
            </div>

            {activeError && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 flex items-start gap-2.5 text-xs text-rose-200"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span className="font-medium leading-relaxed">{activeError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {tab === 'register' && (
                <div>
                  <label className="block text-xs font-bold text-blue-100 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-blue-300/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={e => setDisplayName(e.target.value)}
                      placeholder="e.g. Ananya Sharma"
                      maxLength={100}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-blue-800/70 bg-[#061129] focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 text-sm text-white placeholder-blue-300/40"
                    />
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-blue-100">
                    Email Address or Mobile Number
                  </label>
                  {identifier.trim().length > 0 && (
                    <span
                      className={`text-[11px] font-medium flex items-center gap-1 ${
                        detectedKind === 'unknown' ? 'text-amber-300' : 'text-emerald-300'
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
                    <Phone className="w-4 h-4 text-sky-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  ) : (
                    <Mail className="w-4 h-4 text-blue-300/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  )}
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={e => setIdentifier(e.target.value)}
                    placeholder="student@college.edu or 9876543210"
                    maxLength={254}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-blue-800/70 bg-[#061129] focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 text-sm text-white placeholder-blue-300/40"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-blue-100 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-blue-300/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={tab === 'register' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={tab === 'register' ? 'Minimum 6 characters' : 'Enter your password'}
                    minLength={6}
                    maxLength={128}
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-blue-800/70 bg-[#061129] focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 text-sm text-white placeholder-blue-300/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-blue-300/70 hover:text-white cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {tab === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-blue-100 mb-1.5">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-blue-300/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        minLength={6}
                        maxLength={128}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-blue-800/70 bg-[#061129] focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 text-sm text-white placeholder-blue-300/40"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-blue-100 mb-1.5">
                        Branch
                      </label>
                      <input
                        type="text"
                        value={branch}
                        onChange={e => setBranch(e.target.value)}
                        placeholder="e.g. B.Tech ECE"
                        maxLength={60}
                        className="w-full px-3.5 py-2 rounded-xl border border-blue-800/70 bg-[#061129] focus:border-sky-400 focus:outline-none text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-blue-100 mb-1.5">
                        Target Syllabus
                      </label>
                      <input
                        type="text"
                        value={targetExam}
                        onChange={e => setTargetExam(e.target.value)}
                        placeholder="e.g. JNTUH R22"
                        maxLength={60}
                        className="w-full px-3.5 py-2 rounded-xl border border-blue-800/70 bg-[#061129] focus:border-sky-400 focus:outline-none text-xs text-white"
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer"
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
              <div className="flex-1 h-px bg-blue-800/60" />
              <span className="text-[11px] font-medium text-blue-300/70">Or continue with Google</span>
              <div className="flex-1 h-px bg-blue-800/60" />
            </div>

            <button
              type="button"
              disabled={authBusy}
              onClick={() => void signInWithGoogle()}
              className="w-full py-2.5 px-4 rounded-xl bg-[#061129] hover:bg-[#112856] disabled:opacity-60 border border-blue-700/70 text-blue-100 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              <span>Continue with Google Account</span>
            </button>
          </section>
        </div>
      </main>
    </div>
  );
};
