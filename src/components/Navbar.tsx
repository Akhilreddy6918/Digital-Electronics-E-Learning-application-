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
  LogOut
} from 'lucide-react';
import { useLearning } from '../contexts/LearningContext';

export type AppView =
  | 'dashboard'
  | 'handwritten'
  | 'notes'
  | 'videos'
  | 'quizzes'
  | 'simulator'
  | 'pyq'
  | 'books'
  | 'progress';

interface NavbarProps {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  onOpenChartModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  setActiveView,
  onOpenChartModal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const {
    openAiTutor,
    setIsNotificationsOpen,
    unreadAlertsCount,
    overallReadinessPercent,
    signOutUser,
    profile
  } = useLearning();

  const navItems: { id: AppView; label: string; icon: React.ComponentType<{ className?: string }>; highlight?: boolean }[] = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'progress', label: 'Progress', icon: TrendingUp },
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
    <header className="sticky top-0 z-40 w-full max-w-full overflow-x-clip bg-[#071430]/95 backdrop-blur-md border-b border-blue-800/60 text-white shadow-lg">
      {/* Row 1: Brand & Right Utility Controls */}
      <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-6 h-14 flex items-center justify-between gap-3">
        {/* Brand wordmark */}
        <button
          onClick={() => {
            setActiveView('dashboard');
            setMobileMenuOpen(false);
          }}
          className="flex items-center gap-2.5 text-left text-white hover:opacity-90 transition-opacity cursor-pointer shrink-0 min-w-0"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-sky-400 flex items-center justify-center text-white shadow-sm shrink-0">
            <Cpu className="w-4 h-4" />
          </div>
          <div className="hidden sm:block">
            <span className="text-sm font-extrabold tracking-tight font-sans block leading-tight text-white whitespace-nowrap">
              Digital Electronics
            </span>
            <span className="text-[10px] text-sky-300 font-mono font-medium block leading-tight whitespace-nowrap">
              AI Tutor · Labs · Tracking
            </span>
          </div>
        </button>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden md:inline-block text-[11px] font-mono text-blue-300/75 px-2 py-1 rounded-md bg-[#0A1A3C] border border-blue-800/50 whitespace-nowrap">
            JNTUH R18 / R22 · AICTE
          </span>

          {/* Mobile quick AI Tutor Launch Button (< lg only; desktop uses Row 2 aligned beside Books/PYQs) */}
          <button
            onClick={handleOpenAi}
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors shadow-xs cursor-pointer whitespace-nowrap"
            title="Ask AI Tutor any Digital Electronics or study question"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Tutor</span>
          </button>

          {/* Alert Notifications Bell */}
          <button
            onClick={() => setIsNotificationsOpen(true)}
            className="relative inline-flex items-center justify-center p-2 text-blue-100 bg-[#0D2149] hover:bg-[#143066] border border-blue-700/60 rounded-lg transition-colors cursor-pointer"
            title="Open Alert Notifications & Announcements"
            aria-label="Open Alert Notifications"
          >
            <Bell className="w-4 h-4 text-sky-400" />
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
                ? 'bg-emerald-600 border-emerald-400 text-white'
                : 'bg-[#0D2149] hover:bg-[#143066] border-blue-700/60 text-emerald-300'
            }`}
            title={`Signed in as ${profile.displayName} — View Progress & Saved Data`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>{overallReadinessPercent}%</span>
          </button>

          {/* Sign Out Button */}
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              void signOutUser();
            }}
            className="hidden sm:inline-flex items-center justify-center p-2 text-blue-200 hover:text-white bg-[#0D2149] hover:bg-[#143066] border border-blue-700/60 rounded-lg transition-colors cursor-pointer"
            title="Sign Out (Requires Credential Validation Next Login)"
            aria-label="Sign Out"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-blue-200 hover:text-white hover:bg-[#102652] rounded-lg cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Row 2: Course Navigation Tabs + Charts & AI Tutor Aligned Right Side of PYQs / Books (Desktop) */}
      <div className="hidden lg:block border-t border-blue-800/50 bg-[#050F28]/95">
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
                      ? 'text-amber-300 hover:text-white hover:bg-[#102652] font-bold'
                      : 'text-blue-200/85 hover:text-white hover:bg-[#102652]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Side of PYQs & Books: Charts and AI Tutor aligned on the same bar */}
          <div className="flex items-center gap-2 shrink-0 pl-3 border-l border-blue-800/60">
            {onOpenChartModal && (
              <button
                onClick={onOpenChartModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-200 bg-[#0D2149] hover:bg-[#143066] border border-blue-700/60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                title="View Flip-Flops & Logic Gates Chart Sheets"
              >
                <Layers className="w-3.5 h-3.5 text-sky-400" />
                <span>Charts</span>
              </button>
            )}

            <button
              onClick={handleOpenAi}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors shadow-xs cursor-pointer whitespace-nowrap"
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
        <div className="lg:hidden bg-[#061129] border-b border-blue-800/60 px-4 py-3 space-y-1.5 shadow-xl">
          <div className="grid grid-cols-2 gap-1.5 pb-2 border-b border-blue-900/60">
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
              className="p-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 bg-[#0D2149] text-sky-300 border border-blue-700/60 cursor-pointer"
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
                    : 'text-blue-200 hover:bg-[#102652] hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-2 border-t border-blue-900/60 space-y-1.5">
            {onOpenChartModal && (
              <button
                onClick={() => {
                  onOpenChartModal();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left p-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 text-sky-300 bg-[#0D2149] hover:bg-[#143066] border border-blue-800/60 cursor-pointer"
              >
                <Layers className="w-4 h-4 text-sky-400" />
                <span>Engineering Chart Sheets</span>
              </button>
            )}

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                void signOutUser();
              }}
              className="w-full text-left p-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 text-blue-100 bg-[#0A1938] hover:bg-[#102652] border border-blue-800/60 cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-blue-300" />
              <span>Sign Out ({profile.displayName})</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
