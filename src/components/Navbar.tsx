import React, { useState } from 'react';
import {
  FileText,
  Video,
  Zap,
  HelpCircle,
  GraduationCap,
  BookOpen,
  Cpu,
  Menu,
  X,
  LayoutDashboard,
  Layers,
  PenTool,
  TrendingUp,
  Sparkles,
  Bell,
  UserCheck,
  LogOut,
  ArrowLeft,
  Sun,
  Moon,
  User
} from 'lucide-react';
import { useLearning } from '../contexts/LearningContext';
import { useTheme } from '../contexts/ThemeContext';
import { loadProfileExtras, getAvatarBgClass, AvatarAccentKey } from './ProfileView';

export type AppView =
  | 'dashboard'
  | 'handwritten'
  | 'notes'
  | 'videos'
  | 'quizzes'
  | 'simulator'
  | 'pyq'
  | 'books'
  | 'progress'
  | 'profile';

interface NavbarProps {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  canGoBack?: boolean;
  onGoBack?: () => void;
  onOpenChartModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  setActiveView,
  canGoBack = false,
  onGoBack,
  onOpenChartModal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const {
    openAiTutor,
    setIsNotificationsOpen,
    unreadAlertsCount,
    overallReadinessPercent,
    signOutUser,
    profile,
    user
  } = useLearning();
  const { isDark, toggleTheme } = useTheme();
  const [avatarAccent, setAvatarAccent] = useState<AvatarAccentKey>(() =>
    loadProfileExtras(profile.uid).avatarAccent
  );
  const [navPhotoFailed, setNavPhotoFailed] = useState(false);

  React.useEffect(() => {
    setAvatarAccent(loadProfileExtras(profile.uid).avatarAccent);
    setNavPhotoFailed(false);
    const handleExtrasUpdated = () => {
      setAvatarAccent(loadProfileExtras(profile.uid).avatarAccent);
    };
    window.addEventListener('de-profile-extras-updated', handleExtrasUpdated);
    return () => window.removeEventListener('de-profile-extras-updated', handleExtrasUpdated);
  }, [profile.uid]);

  const profileInitials =
    profile.displayName
      .trim()
      .split(/\s+/)
      .map(w => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'ST';
  const firstName = profile.displayName.trim().split(/\s+/)[0] || 'Profile';

  const navItems: { id: AppView; label: string; icon: React.ComponentType<{ className?: string }>; highlight?: boolean }[] = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'progress', label: 'Progress', icon: TrendingUp },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'handwritten', label: 'HandWritten', icon: PenTool, highlight: true },
    { id: 'notes', label: 'Notes', icon: FileText },
    { id: 'simulator', label: 'Simulator', icon: Zap },
    { id: 'videos', label: 'Videos', icon: Video },
    { id: 'quizzes', label: 'Quizzes', icon: HelpCircle },
    { id: 'pyq', label: 'PYQs', icon: GraduationCap },
    { id: 'books', label: 'Books', icon: BookOpen }
  ];

  const handleOpenAi = () => {
    openAiTutor({
      activeView,
      unitTitle: 'Digital Electronics',
    });
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full max-w-full overflow-x-clip bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 shadow-xs transition-colors">
      {/* Row 1: Top-Left Back Button + Brand + Right Utility Controls */}
      <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-6 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* Far Top-Left Back Button (<- Back) */}
          <button
            type="button"
            onClick={() => {
              if (onGoBack) onGoBack();
              setMobileMenuOpen(false);
            }}
            disabled={!canGoBack}
            aria-label="Go back to previous page"
            title={canGoBack ? 'Go back to previous page' : 'At Overview home'}
            className={`inline-flex items-center justify-center gap-1.5 px-2.5 h-9 rounded-lg border text-xs font-bold transition-colors shrink-0 ${
              canGoBack
                ? 'bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 hover:text-blue-700 dark:hover:text-blue-400 border-slate-300 dark:border-slate-700 hover:border-blue-300 cursor-pointer'
                : 'bg-slate-50 dark:bg-slate-900 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-slate-800 cursor-default'
            }`}
          >
            <ArrowLeft className="w-4 h-4 stroke-[2.25]" />
            <span className="hidden sm:inline">Back</span>
          </button>

          {/* Brand wordmark */}
          <button
            onClick={() => {
              setActiveView('dashboard');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-2.5 text-left text-slate-900 dark:text-slate-100 hover:opacity-85 transition-opacity cursor-pointer shrink-0 min-w-0"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 flex items-center justify-center text-white shadow-xs shrink-0">
              <Cpu className="w-4 h-4" />
            </div>
            <div className="hidden sm:block">
              <span className="text-sm font-extrabold tracking-tight font-sans block leading-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
                Digital Electronics
              </span>
              <span className="text-[10px] text-blue-600 dark:text-blue-400 font-mono font-semibold block leading-tight whitespace-nowrap">
                AI Tutor · Labs · Tracking
              </span>
            </div>
          </button>
        </div>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden md:inline-block text-[11px] font-mono text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 whitespace-nowrap">
            JNTUH R18 / R22 · AICTE
          </span>

          {/* Light / Dark Mode Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            {isDark ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-blue-600" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>

          {/* Mobile quick AI Tutor Launch Button (< lg only; desktop uses Row 2 aligned beside Books/PYQs) */}
          <button
            onClick={handleOpenAi}
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs cursor-pointer whitespace-nowrap"
            title="Ask AI Tutor any Digital Electronics or study question"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Tutor</span>
          </button>

          {/* Alert Notifications Bell */}
          <button
            onClick={() => setIsNotificationsOpen(true)}
            className="relative inline-flex items-center justify-center p-2 text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors cursor-pointer"
            title="Open Alert Notifications & Announcements"
            aria-label="Open Alert Notifications"
          >
            <Bell className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            {unreadAlertsCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-mono font-bold tabular-nums leading-none">
                {unreadAlertsCount > 9 ? '9+' : unreadAlertsCount}
              </span>
            )}
          </button>

          {/* Readiness Quick Progress */}
          <button
            onClick={() => {
              setActiveView('progress');
              setMobileMenuOpen(false);
            }}
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-lg border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
              activeView === 'progress'
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 border-emerald-200 dark:border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
            }`}
            title={`Course Readiness: ${overallReadinessPercent}% — View Progress & Saved Data`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>{overallReadinessPercent}%</span>
          </button>

          {/* Student Profile Button */}
          <button
            type="button"
            onClick={() => {
              setActiveView('profile');
              setMobileMenuOpen(false);
            }}
            className={`inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeView === 'profile'
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
            }`}
            title={`Open Student Profile (${profile.displayName})`}
            aria-label="Open Student Profile"
          >
            {((user?.photoURL || profile.photoUrl) && !navPhotoFailed) ? (
              <img
                src={user?.photoURL || profile.photoUrl}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                onError={() => setNavPhotoFailed(true)}
                className="w-6 h-6 rounded-md object-cover shrink-0"
              />
            ) : (
              <span
                className={`w-6 h-6 rounded-md ${getAvatarBgClass(avatarAccent)} text-white flex items-center justify-center text-[10px] font-mono font-bold shrink-0`}
              >
                {profileInitials}
              </span>
            )}
            <span className="hidden md:inline max-w-[96px] truncate">{firstName}</span>
          </button>

          {/* Sign Out Button */}
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              void signOutUser();
            }}
            className="hidden sm:inline-flex items-center justify-center p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors cursor-pointer"
            title="Sign Out (Requires Credential Validation Next Login)"
            aria-label="Sign Out"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Row 2: Course Navigation Tabs + Charts & AI Tutor Aligned Right Side of PYQs / Books (Desktop) */}
      <div className="hidden lg:block border-t border-slate-200 dark:border-slate-800 bg-slate-50/95 dark:bg-slate-950/80">
        <nav className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-6 h-11 flex items-center justify-between gap-3 text-xs font-semibold">
          <div className="flex items-center gap-1 min-w-0 overflow-x-auto scrollbar-none">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={`px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs font-bold'
                      : item.highlight
                      ? 'text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-500/15 font-bold'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Side of PYQs & Books: Charts and AI Tutor aligned on the same bar */}
          <div className="flex items-center gap-2 shrink-0 pl-3 border-l border-slate-200 dark:border-slate-800">
            {onOpenChartModal && (
              <button
                onClick={onOpenChartModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 hover:border-blue-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                title="View Flip-Flops & Logic Gates Chart Sheets"
              >
                <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Charts</span>
              </button>
            )}

            <button
              onClick={handleOpenAi}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs cursor-pointer whitespace-nowrap"
              title="Ask AI Tutor any Digital Electronics or study question"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Tutor</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 space-y-1.5 shadow-lg">
          <div className="grid grid-cols-2 gap-1.5 pb-2 border-b border-slate-200 dark:border-slate-800">
            <button
              onClick={handleOpenAi}
              className="p-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 bg-blue-600 text-white cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Ask AI Tutor</span>
            </button>
            <button
              onClick={() => {
                setIsNotificationsOpen(true);
                setMobileMenuOpen(false);
              }}
              className="p-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300 border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span>Alerts ({unreadAlertsCount})</span>
            </button>
          </div>

          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveView(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left p-2.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white font-bold'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
            {onOpenChartModal && (
              <button
                onClick={() => {
                  onOpenChartModal();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left p-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-500/15 hover:bg-blue-100 dark:hover:bg-blue-500/25 border border-blue-200 dark:border-blue-500/35 cursor-pointer"
              >
                <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Engineering Chart Sheets</span>
              </button>
            )}

            <button
              onClick={toggleTheme}
              className="w-full text-left p-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span>Switch to Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-blue-600" />
                  <span>Switch to Dark Mode</span>
                </>
              )}
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                void signOutUser();
              }}
              className="w-full text-left p-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-slate-600 dark:text-slate-400" />
              <span>Sign Out ({profile.displayName})</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
