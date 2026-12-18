import React, { useState, useEffect } from 'react';
import {
  User,
  GraduationCap,
  BookOpen,
  Award,
  Flame,
  Zap,
  Bell,
  BellOff,
  Sun,
  Moon,
  LogOut,
  CheckCircle2,
  Save,
  Sparkles,
  ArrowRight,
  Mail,
  ShieldCheck,
  Clock,
  SlidersHorizontal,
} from 'lucide-react';
import { useLearning, CoreUnitId } from '../contexts/LearningContext';
import { useTheme } from '../contexts/ThemeContext';
import { UNIT_OVERVIEWS } from '../data/deNotesData';
import { CIRCUITS_DATA } from '../data/deCircuitsData';

export type AvatarAccentKey = 'blue' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'cyan';

export interface ProfileExtras {
  rollNumber: string;
  college: string;
  semester: string;
  dailyGoalMinutes: number;
  bio: string;
  avatarAccent: AvatarAccentKey;
}

const DEFAULT_EXTRAS: ProfileExtras = {
  rollNumber: '',
  college: '',
  semester: 'II Year · I Sem',
  dailyGoalMinutes: 45,
  bio: '',
  avatarAccent: 'blue',
};

const AVATAR_ACCENTS: { key: AvatarAccentKey; label: string; bgClass: string; ringClass: string }[] = [
  { key: 'blue', label: 'Cobalt Blue', bgClass: 'bg-blue-600', ringClass: 'ring-blue-500' },
  { key: 'indigo', label: 'Indigo', bgClass: 'bg-indigo-600', ringClass: 'ring-indigo-500' },
  { key: 'emerald', label: 'Emerald', bgClass: 'bg-emerald-600', ringClass: 'ring-emerald-500' },
  { key: 'amber', label: 'Amber', bgClass: 'bg-amber-600', ringClass: 'ring-amber-500' },
  { key: 'rose', label: 'Crimson', bgClass: 'bg-rose-600', ringClass: 'ring-rose-500' },
  { key: 'cyan', label: 'Cyan', bgClass: 'bg-cyan-600', ringClass: 'ring-cyan-500' },
];

export function getProfileExtrasStorageKey(uid: string): string {
  return `de_student_profile_extras_${uid || 'default'}`;
}

export function loadProfileExtras(uid: string): ProfileExtras {
  if (typeof window === 'undefined') return DEFAULT_EXTRAS;
  try {
    const raw = window.localStorage.getItem(getProfileExtrasStorageKey(uid));
    if (!raw) return DEFAULT_EXTRAS;
    const parsed = JSON.parse(raw) as Partial<ProfileExtras>;
    return {
      rollNumber: typeof parsed.rollNumber === 'string' ? parsed.rollNumber : '',
      college: typeof parsed.college === 'string' ? parsed.college : '',
      semester: typeof parsed.semester === 'string' && parsed.semester ? parsed.semester : DEFAULT_EXTRAS.semester,
      dailyGoalMinutes:
        typeof parsed.dailyGoalMinutes === 'number' && parsed.dailyGoalMinutes >= 15
          ? parsed.dailyGoalMinutes
          : DEFAULT_EXTRAS.dailyGoalMinutes,
      bio: typeof parsed.bio === 'string' ? parsed.bio : '',
      avatarAccent:
        parsed.avatarAccent && AVATAR_ACCENTS.some((a) => a.key === parsed.avatarAccent)
          ? parsed.avatarAccent
          : 'blue',
    };
  } catch {
    return DEFAULT_EXTRAS;
  }
}

export function getAvatarBgClass(accent: AvatarAccentKey): string {
  return AVATAR_ACCENTS.find((a) => a.key === accent)?.bgClass || 'bg-blue-600';
}

interface ProfileViewProps {
  onNavigateView: (
    view: 'dashboard' | 'handwritten' | 'notes' | 'videos' | 'quizzes' | 'simulator' | 'pyq' | 'books' | 'progress',
    subId?: string
  ) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ onNavigateView }) => {
  const {
    user,
    authMode,
    isAdmin,
    profile,
    unitProgress,
    activityLogs,
    overallReadinessPercent,
    totalVideosCompleted,
    totalCircuitsTested,
    averageQuizScore,
    updateProfilePreferences,
    toggleBrowserAlerts,
    signOutUser,
    openAiTutor,
    setIsNotificationsOpen,
  } = useLearning();
  const { isDark, toggleTheme } = useTheme();

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [branch, setBranch] = useState(profile.branch || 'B.Tech ECE');
  const [targetExam, setTargetExam] = useState(profile.targetExam || 'JNTUH R22');
  const [extras, setExtras] = useState<ProfileExtras>(() => loadProfileExtras(profile.uid));
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setBranch(profile.branch || 'B.Tech ECE');
    setTargetExam(profile.targetExam || 'JNTUH R22');
    setExtras(loadProfileExtras(profile.uid));
    setPhotoFailed(false);
  }, [profile.uid, profile.displayName, profile.branch, profile.targetExam]);

  const initials =
    displayName
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'ST';

  const activeAccent = AVATAR_ACCENTS.find((a) => a.key === extras.avatarAccent) || AVATAR_ACCENTS[0];

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaveMessage(null);

    const cleanName = displayName.trim();
    if (cleanName.length < 2) {
      setFormError('Please enter your full name (at least 2 characters).');
      return;
    }

    setIsSaving(true);
    try {
      await updateProfilePreferences({
        displayName: cleanName,
        branch: branch.trim() || 'B.Tech ECE',
        targetExam: targetExam.trim() || 'JNTUH R22',
      });

      const cleanedExtras: ProfileExtras = {
        rollNumber: extras.rollNumber.trim().slice(0, 32),
        college: extras.college.trim().slice(0, 100),
        semester: extras.semester.trim().slice(0, 40) || DEFAULT_EXTRAS.semester,
        dailyGoalMinutes: extras.dailyGoalMinutes,
        bio: extras.bio.trim().slice(0, 240),
        avatarAccent: extras.avatarAccent,
      };
      setExtras(cleanedExtras);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(
          getProfileExtrasStorageKey(profile.uid),
          JSON.stringify(cleanedExtras)
        );
        window.dispatchEvent(new CustomEvent('de-profile-extras-updated'));
      }

      setSaveMessage('Profile details saved.');
      setTimeout(() => setSaveMessage(null), 3500);
    } catch {
      setFormError('Unable to save profile changes right now. Please retry.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectAccent = (key: AvatarAccentKey) => {
    const next = { ...extras, avatarAccent: key };
    setExtras(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(getProfileExtrasStorageKey(profile.uid), JSON.stringify(next));
      window.dispatchEvent(new CustomEvent('de-profile-extras-updated'));
    }
  };

  const accountEmailOrId =
    user?.email || profile.identifier || 'Student Account';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-900 dark:text-slate-100">
      {/* Top Profile Identity Header */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            {(user?.photoURL || profile.photoUrl) && !photoFailed ? (
              <img
                src={user?.photoURL || profile.photoUrl}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                onError={() => setPhotoFailed(true)}
                className="w-20 h-20 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0 shadow-xs"
              />
            ) : (
              <div
                className={`w-20 h-20 rounded-2xl ${activeAccent.bgClass} text-white flex items-center justify-center text-2xl font-extrabold font-mono shrink-0 shadow-sm`}
              >
                {initials}
              </div>
            )}

            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight truncate">
                  {profile.displayName}
                </h1>
              </div>

              {/* Unboxed typographic metadata */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  {profile.branch}
                </span>
                <span aria-hidden="true">·</span>
                <span>{profile.targetExam}</span>
                {extras.semester && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{extras.semester}</span>
                  </>
                )}
                {extras.rollNumber && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{extras.rollNumber}</span>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span className="font-mono">{accountEmailOrId}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>
                    {authMode === 'google'
                      ? isAdmin
                        ? 'Google Cloud Synced (Admin)'
                        : 'Google Cloud Sync Active'
                      : 'Verified Student Account'}
                  </span>
                </span>
              </div>

              {extras.bio && (
                <p className="text-xs text-slate-600 dark:text-slate-300 pt-1 max-w-2xl leading-relaxed">
                  {extras.bio}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateView('progress')}
              className="px-4 py-2 text-xs font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-500/15 hover:bg-blue-100 dark:hover:bg-blue-500/25 border border-blue-200 dark:border-blue-500/35 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Progress Tracker</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => void signOutUser()}
              className="px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column Academic Stats Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block">
            Overall Course Readiness
          </span>
          <span className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white tabular-nums mt-1 block">
            {overallReadinessPercent}%
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
            Across Units 1 to 5
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span>Active Study Streak</span>
          </span>
          <span className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white tabular-nums mt-1 block">
            {profile.streakDays} {profile.streakDays === 1 ? 'Day' : 'Days'}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
            Daily Goal · {extras.dailyGoalMinutes} min/day
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Total Learning XP</span>
          </span>
          <span className="text-2xl font-extrabold font-mono text-blue-700 dark:text-blue-400 tabular-nums mt-1 block">
            {profile.xpPoints.toLocaleString()} XP
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block tabular-nums">
            {totalVideosCompleted} lectures · {totalCircuitsTested}/{CIRCUITS_DATA.length} circuits
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Average Quiz Score</span>
          </span>
          <span className="text-2xl font-extrabold font-mono text-emerald-700 dark:text-emerald-400 tabular-nums mt-1 block">
            {averageQuizScore}%
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
            Chapter assessment average
          </span>
        </div>
      </section>

      {/* Main Split: Profile Editor Form + Study Preferences */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Academic & Personal Details Form */}
        <form
          onSubmit={handleSaveAll}
          className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 shadow-xs"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Personal &amp; Academic Details</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Update your student profile, branch, and university syllabus target.
              </p>
            </div>
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/35 text-xs font-medium text-rose-800 dark:text-rose-200">
              {formError}
            </div>
          )}

          {saveMessage && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 text-xs font-semibold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{saveMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="profile-display-name"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="profile-display-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={100}
                required
                placeholder="Enter your full name"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="profile-branch"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Branch / Department
              </label>
              <select
                id="profile-branch"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
              >
                <option value="B.Tech ECE">B.Tech ECE</option>
                <option value="B.Tech EEE">B.Tech EEE</option>
                <option value="B.Tech CSE">B.Tech CSE</option>
                <option value="B.Tech EIE">B.Tech EIE</option>
                <option value="Diploma ECE">Diploma ECE</option>
                <option value="B.E. Electronics">B.E. Electronics</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="profile-target-exam"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Target Syllabus / Exam
              </label>
              <select
                id="profile-target-exam"
                value={targetExam}
                onChange={(e) => setTargetExam(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
              >
                <option value="JNTUH R22">JNTUH R22</option>
                <option value="JNTUH R18">JNTUH R18</option>
                <option value="AICTE Model">AICTE Model</option>
                <option value="GATE ECE">GATE ECE</option>
                <option value="University Semester">University Semester</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="profile-roll-number"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Roll Number / Hall Ticket
              </label>
              <input
                id="profile-roll-number"
                type="text"
                value={extras.rollNumber}
                onChange={(e) => setExtras((prev) => ({ ...prev, rollNumber: e.target.value }))}
                maxLength={32}
                placeholder="e.g. 22H51A0401"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="profile-semester"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Year &amp; Semester
              </label>
              <select
                id="profile-semester"
                value={extras.semester}
                onChange={(e) => setExtras((prev) => ({ ...prev, semester: e.target.value }))}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
              >
                <option value="I Year · II Sem">I Year · II Sem</option>
                <option value="II Year · I Sem">II Year · I Sem</option>
                <option value="II Year · II Sem">II Year · II Sem</option>
                <option value="III Year · I Sem">III Year · I Sem</option>
                <option value="Final Year / GATE">Final Year / GATE</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="profile-college"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                College / University
              </label>
              <input
                id="profile-college"
                type="text"
                value={extras.college}
                onChange={(e) => setExtras((prev) => ({ ...prev, college: e.target.value }))}
                maxLength={100}
                placeholder="e.g. JNTUH University College"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="profile-daily-goal"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Daily Study Target
              </label>
              <select
                id="profile-daily-goal"
                value={extras.dailyGoalMinutes}
                onChange={(e) =>
                  setExtras((prev) => ({ ...prev, dailyGoalMinutes: Number(e.target.value) }))
                }
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
              >
                <option value={30}>30 minutes / day</option>
                <option value={45}>45 minutes / day</option>
                <option value={60}>60 minutes / day</option>
                <option value={90}>90 minutes / day</option>
                <option value={120}>120 minutes / day</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="profile-bio"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Study Goal / Focus Note
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                value={extras.bio}
                onChange={(e) => setExtras((prev) => ({ ...prev, bio: e.target.value }))}
                maxLength={240}
                placeholder="e.g. Mastering K-Maps, Sequential Circuits, and 2020–2024 JNTUH PYQs before mid-sem exams."
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 resize-none"
              />
            </div>

            {(!(user?.photoURL || profile.photoUrl) || photoFailed) && (
              <div className="sm:col-span-2 pt-1">
                <span className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Avatar Color
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  {AVATAR_ACCENTS.map((accent) => {
                    const selected = extras.avatarAccent === accent.key;
                    return (
                      <button
                        key={accent.key}
                        type="button"
                        onClick={() => handleSelectAccent(accent.key)}
                        aria-label={`Select ${accent.label} avatar color`}
                        title={accent.label}
                        className={`w-8 h-8 rounded-lg ${accent.bgClass} cursor-pointer transition-transform ${
                          selected
                            ? `ring-2 ${accent.ringClass} ring-offset-2 dark:ring-offset-slate-900 scale-105`
                            : 'opacity-80 hover:opacity-100'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Changes apply immediately across your workspace.
            </span>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold rounded-xl inline-flex items-center gap-2 transition-colors shadow-xs cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </form>

        {/* Right Column: Preferences, Account & Unit Summary */}
        <div className="lg:col-span-5 space-y-6">
          {/* App Appearance & Notification Preferences */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Workspace Preferences</span>
            </h2>

            {/* Theme Mode Row */}
            <div className="flex items-center justify-between gap-3 py-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-sm font-semibold text-slate-900 dark:text-white block">
                  Display Theme
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {isDark ? 'Dark Mode is currently active' : 'Light Mode is currently active'}
                </span>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isDark ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span>Switch to Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-blue-600" />
                    <span>Switch to Dark</span>
                  </>
                )}
              </button>
            </div>

            {/* Browser Alerts Row */}
            <div className="flex items-center justify-between gap-3 py-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-sm font-semibold text-slate-900 dark:text-white block">
                  Browser Study Alerts
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {profile.browserAlertsEnabled
                    ? 'Desktop exam reminders enabled'
                    : 'Alerts stay inside the app bell center'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void toggleBrowserAlerts()}
                className={`px-3.5 py-2 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  profile.browserAlertsEnabled
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {profile.browserAlertsEnabled ? (
                  <>
                    <Bell className="w-3.5 h-3.5" />
                    <span>Enabled</span>
                  </>
                ) : (
                  <>
                    <BellOff className="w-3.5 h-3.5" />
                    <span>Enable</span>
                  </>
                )}
              </button>
            </div>

            {/* AI Tutor & Alerts Quick Buttons */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setIsNotificationsOpen(true)}
                className="py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Notification Center</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  openAiTutor({
                    activeView: 'Student Profile',
                    prefillQuestion: `Create a personalized study checklist for a ${branch} (${targetExam}) student with ${overallReadinessPercent}% readiness.`,
                  })
                }
                className="py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Study Coach</span>
              </button>
            </div>
          </section>

          {/* Compact Unit Mastery Overview */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Syllabus Mastery</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigateView('progress')}
                className="text-xs font-bold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Full Report
              </button>
            </div>

            <div className="space-y-3">
              {UNIT_OVERVIEWS.map((unit) => {
                const pct = unitProgress[unit.id as CoreUnitId]?.masteryPercent || 0;
                return (
                  <div key={unit.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigateView('handwritten', unit.id)}
                        className="font-semibold text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 text-left truncate cursor-pointer"
                      >
                        {unit.number}: {unit.title}
                      </button>
                      <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums shrink-0">
                        {pct}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700">
                      <div
                        className="h-full bg-gradient-to-r from-blue-600 to-sky-500 rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Recent Account Activity */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Recent Milestones</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigateView('notes')}
                className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Resume Notes</span>
              </button>
            </div>

            {activityLogs.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-1">
                Start reading notes, watching lectures, or simulating gates to populate your learning log.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {activityLogs.slice(0, 5).map((act) => (
                  <div key={act.id} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                      {act.title}
                    </span>
                    <span className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                      +{act.xpEarned} XP
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
