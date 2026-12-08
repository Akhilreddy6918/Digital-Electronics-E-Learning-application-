import React, { useState } from 'react';
import {
  Flame,
  Zap,
  CheckCircle2,
  BookOpen,
  Video,
  HelpCircle,
  Sparkles,
  Bell,
  ArrowRight,
  LogIn,
  LogOut,
  Edit3,
  Clock,
  GraduationCap,
} from 'lucide-react';
import { useLearning, CoreUnitId } from '../contexts/LearningContext';
import { UNIT_OVERVIEWS } from '../data/deNotesData';

interface StudentProgressViewProps {
  onNavigateView: (
    view: 'dashboard' | 'handwritten' | 'notes' | 'videos' | 'quizzes' | 'simulator' | 'pyq' | 'books',
    subId?: string
  ) => void;
}

export const StudentProgressView: React.FC<StudentProgressViewProps> = ({
  onNavigateView,
}) => {
  const {
    isAuthenticated,
    authMode,
    isAdmin,
    profile,
    unitProgress,
    activityLogs,
    overallReadinessPercent,
    totalVideosCompleted,
    totalCircuitsTested,
    averageQuizScore,
    signInWithGoogle,
    signOutUser,
    updateProfilePreferences,
    sendPersonalAlert,
    openAiTutor,
    setIsNotificationsOpen,
  } = useLearning();

  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState(profile.displayName);
  const [branchInput, setBranchInput] = useState(profile.branch);
  const [examInput, setExamInput] = useState(profile.targetExam);
  const [reminderUnit, setReminderUnit] = useState('Unit 1');
  const [reminderSaved, setReminderSaved] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfilePreferences({
      displayName: nameInput,
      branch: branchInput,
      targetExam: examInput,
    });
    setIsEditing(false);
  };

  const handleScheduleStudyAlert = async () => {
    await sendPersonalAlert({
      title: `Study Reminder: ${reminderUnit}`,
      message: `Scheduled reminder active for ${reminderUnit}. Review HandWritten Notes and complete the 20-question chapter quiz.`,
      severity: 'info',
      category: 'reminder',
      actionView: 'handwritten',
    });
    setReminderSaved(true);
    setTimeout(() => setReminderSaved(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100">
      {/* Top Student Profile & Cloud Sync Header */}
      <div className="bg-[#0B1B3B] rounded-2xl border border-blue-800/60 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xl">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 text-white flex items-center justify-center text-lg font-bold font-mono shrink-0 shadow-md">
            {profile.displayName
              .split(' ')
              .map((w) => w[0])
              .join('')
              .slice(0, 2)
              .toUpperCase() || 'ST'}
          </div>

          <div className="space-y-1">
            {isEditing ? (
              <form onSubmit={handleSaveProfile} className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="px-2.5 py-1 text-sm font-semibold bg-[#061129] border border-blue-700/70 rounded-lg text-white"
                  placeholder="Full Name"
                  required
                />
                <input
                  type="text"
                  value={branchInput}
                  onChange={(e) => setBranchInput(e.target.value)}
                  className="px-2.5 py-1 text-xs bg-[#061129] border border-blue-700/70 rounded-lg text-white"
                  placeholder="Branch (e.g. ECE)"
                />
                <input
                  type="text"
                  value={examInput}
                  onChange={(e) => setExamInput(e.target.value)}
                  className="px-2.5 py-1 text-xs bg-[#061129] border border-blue-700/70 rounded-lg text-white"
                  placeholder="Target Exam"
                />
                <button
                  type="submit"
                  className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Save
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {profile.displayName}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setNameInput(profile.displayName);
                    setBranchInput(profile.branch);
                    setExamInput(profile.targetExam);
                    setIsEditing(true);
                  }}
                  className="text-xs font-medium text-sky-300 hover:text-sky-200 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 text-xs text-blue-200/75">
              <span>{profile.branch}</span>
              <span aria-hidden="true">·</span>
              <span>{profile.targetExam}</span>
              {profile.identifier && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-sky-200">{profile.identifier}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="text-emerald-300 font-medium">
                {authMode === 'google'
                  ? isAdmin
                    ? 'Verified Instructor / Admin (Cloud Synced)'
                    : 'Google Cloud Sync Active'
                  : 'Account Progress Saved Automatically'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-6 pr-2">
            <div>
              <span className="text-xs text-blue-200/75 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>Streak</span>
              </span>
              <span className="text-xl font-bold font-mono text-white tabular-nums">
                {profile.streakDays} Days
              </span>
            </div>

            <div>
              <span className="text-xs text-blue-200/75 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-sky-400" />
                <span>XP Earned</span>
              </span>
              <span className="text-xl font-bold font-mono text-sky-300 tabular-nums">
                {profile.xpPoints.toLocaleString()} XP
              </span>
            </div>
          </div>

          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="px-4 py-2 text-xs font-semibold text-blue-100 bg-[#061129] hover:bg-[#132959] border border-blue-700/60 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In with Google</span>
            </button>
          )}
        </div>
      </div>

      {/* 4-Column KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0B1B3B] rounded-xl border border-blue-800/60 p-5 shadow-md">
          <span className="text-xs text-blue-200/75 block">Overall Course Readiness</span>
          <span className="text-2xl font-bold font-mono text-white tabular-nums mt-1 block">
            {overallReadinessPercent}%
          </span>
          <span className="text-xs text-blue-300/70 mt-1 block">
            Weighted across Units 1 to 5
          </span>
        </div>

        <div className="bg-[#0B1B3B] rounded-xl border border-blue-800/60 p-5 shadow-md">
          <span className="text-xs text-blue-200/75 block">Lectures Completed</span>
          <span className="text-2xl font-bold font-mono text-white tabular-nums mt-1 block">
            {totalVideosCompleted} / 228
          </span>
          <span className="text-xs text-blue-300/70 mt-1 block">
            YouTube video lecture syllabus
          </span>
        </div>

        <div className="bg-[#0B1B3B] rounded-xl border border-blue-800/60 p-5 shadow-md">
          <span className="text-xs text-blue-200/75 block">Circuits Simulated</span>
          <span className="text-2xl font-bold font-mono text-white tabular-nums mt-1 block">
            {totalCircuitsTested} / 24
          </span>
          <span className="text-xs text-blue-300/70 mt-1 block">
            Interactive gates &amp; flip-flops
          </span>
        </div>

        <div className="bg-[#0B1B3B] rounded-xl border border-blue-800/60 p-5 shadow-md">
          <span className="text-xs text-blue-200/75 block">Average Quiz Mastery</span>
          <span className="text-2xl font-bold font-mono text-emerald-300 tabular-nums mt-1 block">
            {averageQuizScore}%
          </span>
          <span className="text-xs text-blue-300/70 mt-1 block">
            Best scores across attempted units
          </span>
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Unit-by-Unit Progress Matrix */}
        <div className="lg:col-span-8 bg-[#0B1B3B] rounded-2xl border border-blue-800/60 p-6 space-y-5 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-blue-800/60">
            <div>
              <h2 className="text-lg font-bold text-white">
                Unit-by-Unit Process Tracking
              </h2>
              <p className="text-xs text-blue-200/75 mt-0.5">
                Progress updates automatically as you read HandWritten Notes, watch lectures, test circuits, and complete quizzes.
              </p>
            </div>
          </div>

          <div className="divide-y divide-blue-900/60 space-y-4">
            {UNIT_OVERVIEWS.map((unit) => {
              const uId = unit.id as CoreUnitId;
              const stats = unitProgress[uId];
              const pct = stats?.masteryPercent || 0;

              return (
                <div key={unit.id} className="pt-4 first:pt-0 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-mono font-semibold text-sky-300">
                        {unit.number}
                      </span>
                      <h3 className="text-sm font-bold text-white">{unit.title}</h3>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold font-mono text-white tabular-nums">
                        {pct}%
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigateView('handwritten', unit.id)}
                        className="px-3 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-lg inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Continue</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Progress Track */}
                  <div className="w-full h-2 bg-[#061129] rounded-full overflow-hidden border border-blue-900/60">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-sky-400 rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-blue-200/75 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                      <span>Notes: {stats?.notesPagesViewed.length || 0} pages</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Video className="w-3.5 h-3.5 text-rose-400" />
                      <span>Videos: {stats?.videosCompleted.length || 0}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      <span>Circuits: {stats?.circuitsTested.length || 0}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Best Quiz: {stats?.quizBestScore || 0}%</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <GraduationCap className="w-3.5 h-3.5 text-blue-300" />
                      <span>PYQs: {stats?.pyqsReviewed.length || 0}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          {/* AI Study Plan Coach Card */}
          <div className="bg-gradient-to-br from-[#0E2452] to-[#081533] text-white rounded-2xl border border-sky-500/40 p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-sky-300" />
              <h3 className="text-base font-bold">AI Personalized Study Plan</h3>
            </div>
            <p className="text-xs text-blue-100/80 leading-relaxed">
              Get a customized revision plan or clear doubts across any weak syllabus topic using the AI Tutor.
            </p>
            <button
              type="button"
              onClick={() =>
                openAiTutor({
                  activeView: 'Student Progress Tracker',
                  prefillQuestion: `My current overall readiness is ${overallReadinessPercent}% and my average quiz score is ${averageQuizScore}%. Give me a focused 5-day revision plan for JNTUH Digital Electronics Units 1 to 5.`,
                })
              }
              className="w-full py-2.5 px-4 bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-bold rounded-lg transition-colors cursor-pointer"
            >
              Generate AI Revision Plan
            </button>
          </div>

          {/* Quick Alert Reminder Trigger */}
          <div className="bg-[#0B1B3B] rounded-2xl border border-blue-800/60 p-6 space-y-3 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-400" />
                <span>Send Study Alert</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsNotificationsOpen(true)}
                className="text-xs font-medium text-sky-300 hover:underline cursor-pointer"
              >
                Open Center
              </button>
            </div>
            <p className="text-xs text-blue-200/75">
              Send yourself a study reminder alert or open the Notification Center to manage push alerts.
            </p>
            <div className="flex items-center gap-2">
              <select
                value={reminderUnit}
                onChange={(e) => setReminderUnit(e.target.value)}
                className="flex-1 px-3 py-2 text-xs bg-[#061129] border border-blue-800/70 rounded-lg text-white focus:outline-none focus:border-sky-400"
              >
                <option value="Unit 1">Unit 1: Number Systems</option>
                <option value="Unit 2">Unit 2: K-Maps &amp; Logic</option>
                <option value="Unit 3">Unit 3: Combinational</option>
                <option value="Unit 4">Unit 4: Sequential</option>
                <option value="Unit 5">Unit 5: Memory &amp; Counters</option>
              </select>
              <button
                type="button"
                onClick={() => void handleScheduleStudyAlert()}
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Send Alert
              </button>
            </div>
            {reminderSaved && (
              <p className="text-xs text-emerald-300 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Alert dispatched to your Notification Center.</span>
              </p>
            )}
          </div>

          {/* Recent Learning Activity Log */}
          <div className="bg-[#0B1B3B] rounded-2xl border border-blue-800/60 p-6 space-y-4 shadow-lg">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-sky-400" />
              <span>Recent Study Activity</span>
            </h3>

            {activityLogs.length === 0 ? (
              <p className="text-xs text-blue-200/70 py-2">
                No tracked activity yet. Start reading notes, testing a circuit, or asking the AI Tutor!
              </p>
            ) : (
              <div className="divide-y divide-blue-900/60 max-h-72 overflow-y-auto pr-1">
                {activityLogs.slice(0, 12).map((act) => (
                  <div key={act.id} className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">
                        {act.title}
                      </p>
                      <span className="text-[11px] text-blue-300/70">
                        {act.unitId.toUpperCase()} ·{' '}
                        {new Date(act.createdAtMs).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-emerald-300 shrink-0 tabular-nums">
                      +{act.xpEarned} XP
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
