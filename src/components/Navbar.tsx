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
  Search,
  LayoutDashboard,
  Layers,
  PenTool,
  FileCode,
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
  onOpenCodeExportModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  setActiveView,
  onOpenChartModal,
  onOpenCodeExportModal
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
    <header className="sticky top-0 z-40 w-full bg-slate-900 border-b border-slate-800 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        {/* Brand wordmark */}
        <button
          onClick={() => {
            setActiveView('dashboard');
            setMobileMenuOpen(false);
          }}
          className="flex items-center gap-2 text-left text-white hover:opacity-90 transition-opacity cursor-pointer shrink-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-sky-600 flex items-center justify-center text-white shadow-xs">
            <Cpu className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="hidden sm:block">
            <span className="text-sm font-extrabold tracking-tight font-sans block leading-tight text-white">
              Digital Electronics
            </span>
            <span className="text-[10px] text-sky-400 font-mono font-medium block leading-tight">
              AI Tutor · Labs · Analytics
            </span>
          </div>
        </button>

        {/* Primary Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 text-xs font-semibold">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-sky-600 text-white shadow-xs font-bold'
                    : item.highlight
                    ? 'text-amber-300 hover:text-white hover:bg-slate-800 font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* AI Tutor Launch Button */}
          <button
            onClick={handleOpenAi}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors shadow-xs cursor-pointer whitespace-nowrap"
            title="Ask AI Tutor any Digital Electronics or study question"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Tutor</span>
          </button>

          {/* Alert Notifications Bell */}
          <button
            onClick={() => setIsNotificationsOpen(true)}
            className="relative inline-flex items-center justify-center p-2 text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors cursor-pointer"
            title="Open Alert Notifications & Announcements"
            aria-label="Open Alert Notifications"
          >
            <Bell className="w-4 h-4 text-sky-400" />
            {unreadAlertsCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 rounded bg-rose-600 text-white text-[10px] font-mono font-bold tabular-nums leading-tight">
                {unreadAlertsCount > 9 ? '9+' : unreadAlertsCount}
              </span>
            )}
          </button>

          {/* Readiness / Account Progress Quick Pill */}
          <button
            onClick={() => {
              setActiveView('progress');
              setMobileMenuOpen(false);
            }}
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-lg border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
              activeView === 'progress'
                ? 'bg-emerald-600 border-emerald-500 text-white'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-emerald-300'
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
            className="hidden sm:inline-flex items-center justify-center p-2 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors cursor-pointer"
            title="Sign Out (Requires Credential Validation Next Login)"
            aria-label="Sign Out"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>

          {/* ODF / PDF Code Export Center (Desktop XL+) */}
          {onOpenCodeExportModal && (
            <button
              onClick={onOpenCodeExportModal}
              className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-sky-200 bg-sky-950/80 hover:bg-sky-900 border border-sky-700/70 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              title="Download Source Code & Documentation in ODF & PDF format"
            >
              <FileCode className="w-3.5 h-3.5 text-sky-400" />
              <span>Code Hub</span>
            </button>
          )}

          {/* Chart Sheets (Desktop 2XL+) */}
          {onOpenChartModal && (
            <button
              onClick={onOpenChartModal}
              className="hidden 2xl:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              title="View Flip-Flops & Logic Gates Chart Sheets"
            >
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <span>Charts</span>
            </button>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-950 border-b border-slate-800 px-4 py-3 space-y-1.5 shadow-xl">
          <div className="grid grid-cols-2 gap-1.5 pb-2 border-b border-slate-800">
            <button
              onClick={handleOpenAi}
              className="p-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 bg-indigo-600 text-white cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Ask AI Tutor</span>
            </button>
            <button
              onClick={() => {
                setIsNotificationsOpen(true);
                setMobileMenuOpen(false);
              }}
              className="p-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 bg-slate-800 text-sky-300 border border-slate-700 cursor-pointer"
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
                    ? 'bg-sky-600 text-white font-bold'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-2 border-t border-slate-800 space-y-1.5">
            {onOpenChartModal && (
              <button
                onClick={() => {
                  onOpenChartModal();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left p-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 text-emerald-300 bg-slate-900 hover:bg-slate-800 cursor-pointer"
              >
                <Layers className="w-4 h-4 text-emerald-400" />
                <span>Engineering Chart Sheets</span>
              </button>
            )}

            <a
              href="/ALL_PROJECT_SOURCE_CODE.pdf"
              download="ALL_PROJECT_SOURCE_CODE.pdf"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-left p-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 text-white bg-rose-600 hover:bg-rose-500 cursor-pointer shadow-xs"
            >
              <FileCode className="w-4 h-4 text-rose-200" />
              <span>Download All Code (One PDF)</span>
            </a>

            {onOpenCodeExportModal && (
              <button
                onClick={() => {
                  onOpenCodeExportModal();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left p-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 text-sky-300 bg-sky-950/60 hover:bg-sky-900 border border-sky-800/80 cursor-pointer"
              >
                <Search className="w-4 h-4 text-sky-400" />
                <span>Technology Hub (ODF / PDF)</span>
              </button>
            )}

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                void signOutUser();
              }}
              className="w-full text-left p-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-slate-400" />
              <span>Sign Out ({profile.displayName})</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
