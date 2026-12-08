import React, { useState } from 'react';
import {
  Bell,
  X,
  CheckCheck,
  Trash2,
  Send,
  Megaphone,
  Award,
  AlertTriangle,
  Info,
  BellRing,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { useLearning } from '../contexts/LearningContext';

interface NotificationCenterDrawerProps {
  onNavigateView: (view: any) => void;
}

export const NotificationCenterDrawer: React.FC<NotificationCenterDrawerProps> = ({
  onNavigateView,
}) => {
  const {
    isNotificationsOpen,
    setIsNotificationsOpen,
    personalAlerts,
    announcements,
    unreadAlertsCount,
    profile,
    isAdmin,
    user,
    toggleBrowserAlerts,
    markAlertRead,
    markAllAlertsRead,
    deleteAlert,
    sendPersonalAlert,
    sendBroadcastAnnouncement,
    signInWithGoogle,
  } = useLearning();

  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'broadcasts'>('all');
  const [showComposer, setShowComposer] = useState<boolean>(false);
  const [composerMode, setComposerMode] = useState<'personal' | 'broadcast'>('personal');
  const [alertTitle, setAlertTitle] = useState<string>('');
  const [alertMessage, setAlertMessage] = useState<string>('');
  const [alertSeverity, setAlertSeverity] = useState<'info' | 'warning' | 'urgent'>('info');
  const [targetUnit, setTargetUnit] = useState<string>('All Units');
  const [sending, setSending] = useState<boolean>(false);
  const [composerStatus, setComposerStatus] = useState<string | null>(null);

  if (!isNotificationsOpen) return null;

  const filteredPersonal =
    activeTab === 'unread'
      ? personalAlerts.filter((a) => !a.isRead)
      : personalAlerts;

  const handleSendAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertTitle.trim() || !alertMessage.trim() || sending) return;
    setSending(true);
    setComposerStatus(null);

    try {
      if (composerMode === 'broadcast' && isAdmin) {
        await sendBroadcastAnnouncement({
          title: alertTitle,
          message: alertMessage,
          priority: alertSeverity === 'urgent' ? 'urgent' : alertSeverity === 'warning' ? 'exam' : 'info',
          targetUnit,
        });
        setComposerStatus('Broadcast announcement sent live to all students.');
      } else {
        await sendPersonalAlert({
          title: alertTitle,
          message: alertMessage,
          severity: alertSeverity,
          category: 'reminder',
          actionView: 'progress',
        });
        setComposerStatus('Alert notification sent and logged.');
      }
      setAlertTitle('');
      setAlertMessage('');
    } catch (err: unknown) {
      setComposerStatus(err instanceof Error ? err.message : 'Unable to send alert.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#020714]/70 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#071430] h-full flex flex-col border-l border-blue-800/70 shadow-2xl text-slate-100">
        {/* Header */}
        <div className="px-5 py-4 border-b border-blue-800/60 bg-[#050E24] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#0D2149] border border-blue-700/60 flex items-center justify-center">
              <Bell className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Alert Notifications</h2>
              <p className="text-[11px] text-blue-300/75 tabular-nums">
                {unreadAlertsCount} unread · {announcements.length} announcements
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsNotificationsOpen(false)}
            className="p-2 text-blue-300 hover:text-white hover:bg-[#0D2149] rounded-lg transition-colors cursor-pointer"
            title="Close notifications"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Browser Push Opt-In & Actions Bar */}
        <div className="px-5 py-3 bg-[#061129] border-b border-blue-800/60 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => void toggleBrowserAlerts()}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                profile.browserAlertsEnabled
                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                  : 'bg-[#0B1B3B] border-blue-700/60 text-blue-100 hover:bg-[#122958]'
              }`}
            >
              <BellRing className="w-3.5 h-3.5" />
              <span>
                {profile.browserAlertsEnabled ? 'Desktop Alerts On' : 'Enable Desktop Alerts'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowComposer((s) => !s)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{showComposer ? 'Hide Composer' : 'Send Alert'}</span>
            </button>
          </div>

          {/* Filter Segmented Tabs */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-1 bg-[#0B1B3B] border border-blue-800/60 rounded-lg">
              {(['all', 'unread', 'broadcasts'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer capitalize ${
                    activeTab === tab
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-blue-200/75 hover:text-white'
                  }`}
                >
                  {tab === 'broadcasts' ? 'Announcements' : tab}
                </button>
              ))}
            </div>

            {unreadAlertsCount > 0 && activeTab !== 'broadcasts' && (
              <button
                type="button"
                onClick={() => void markAllAlertsRead()}
                className="text-xs font-medium text-sky-300 hover:text-sky-200 flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>
        </div>

        {/* Interactive Send Alert / Admin Broadcast Composer */}
        {showComposer && (
          <form
            onSubmit={handleSendAlert}
            className="p-4 bg-[#0B1B3B] border-b border-blue-800/60 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">
                Compose Alert Notification
              </span>
              {isAdmin && (
                <div className="flex items-center gap-1 p-0.5 bg-[#061129] rounded-md text-[11px] border border-blue-800/60">
                  <button
                    type="button"
                    onClick={() => setComposerMode('personal')}
                    className={`px-2 py-0.5 rounded font-medium cursor-pointer ${
                      composerMode === 'personal'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-blue-200/75'
                    }`}
                  >
                    Personal Alert
                  </button>
                  <button
                    type="button"
                    onClick={() => setComposerMode('broadcast')}
                    className={`px-2 py-0.5 rounded font-medium cursor-pointer ${
                      composerMode === 'broadcast'
                        ? 'bg-sky-500 text-slate-950 shadow-xs'
                        : 'text-blue-200/75'
                    }`}
                  >
                    Broadcast All
                  </button>
                </div>
              )}
            </div>

            {!user && (
              <div className="p-2.5 rounded-lg bg-[#061129] border border-blue-800/60 flex items-center justify-between gap-2 text-[11px] text-blue-200/80">
                <span>Sign in with Google for cloud cross-device sync.</span>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="text-sky-300 font-semibold hover:underline cursor-pointer shrink-0"
                >
                  Sign In
                </button>
              </div>
            )}

            <input
              type="text"
              value={alertTitle}
              onChange={(e) => setAlertTitle(e.target.value)}
              placeholder="Alert title (e.g., Unit 3 K-Map Revision Tonight)"
              maxLength={140}
              required
              className="w-full px-3 py-2 text-xs bg-[#061129] border border-blue-800/70 rounded-lg text-white placeholder-blue-300/45 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />

            <textarea
              rows={2}
              value={alertMessage}
              onChange={(e) => setAlertMessage(e.target.value)}
              placeholder="Write your alert message or exam notification..."
              maxLength={600}
              required
              className="w-full px-3 py-2 text-xs bg-[#061129] border border-blue-800/70 rounded-lg text-white placeholder-blue-300/45 focus:outline-none focus:ring-2 focus:ring-sky-500/40 resize-none"
            />

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <select
                  value={alertSeverity}
                  onChange={(e) => setAlertSeverity(e.target.value as any)}
                  className="px-2.5 py-1.5 text-xs bg-[#061129] border border-blue-800/70 rounded-lg text-white focus:outline-none"
                >
                  <option value="info">Info Notice</option>
                  <option value="warning">Study Reminder</option>
                  <option value="urgent">Exam Urgent</option>
                </select>

                {composerMode === 'broadcast' && isAdmin && (
                  <select
                    value={targetUnit}
                    onChange={(e) => setTargetUnit(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-[#061129] border border-blue-800/70 rounded-lg text-white focus:outline-none"
                  >
                    <option value="All Units">All Units</option>
                    <option value="Unit 1">Unit 1</option>
                    <option value="Unit 2">Unit 2</option>
                    <option value="Unit 3">Unit 3</option>
                    <option value="Unit 4">Unit 4</option>
                    <option value="Unit 5">Unit 5</option>
                  </select>
                )}
              </div>

              <button
                type="submit"
                disabled={sending}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {sending
                  ? 'Sending...'
                  : composerMode === 'broadcast' && isAdmin
                  ? 'Broadcast to All'
                  : 'Send Alert'}
              </button>
            </div>

            {composerStatus && (
              <p className="text-[11px] text-emerald-300 font-medium">{composerStatus}</p>
            )}
          </form>
        )}

        {/* Alert Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#040B1B]">
          {activeTab === 'broadcasts' ? (
            announcements.length === 0 ? (
              <div className="p-8 text-center bg-[#0B1B3B] rounded-xl border border-blue-800/60 text-xs text-blue-200/75">
                No platform announcements posted yet.
              </div>
            ) : (
              announcements.map((ann) => (
                <div
                  key={ann.id}
                  className="p-4 rounded-xl bg-[#0B1B3B] border border-blue-800/60 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Megaphone className="w-4 h-4 text-sky-400 shrink-0" />
                      <h3 className="text-xs font-bold text-white">{ann.title}</h3>
                    </div>
                    <span className="text-[11px] font-medium text-blue-300/75 shrink-0">
                      {ann.priority === 'urgent'
                        ? 'Urgent'
                        : ann.priority === 'exam'
                        ? 'Exam Alert'
                        : 'Notice'}
                    </span>
                  </div>
                  <p className="text-xs text-blue-100/80 leading-relaxed">{ann.message}</p>
                  <div className="flex items-center gap-2 text-[11px] text-blue-300/65">
                    <span>{ann.authorName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ann.targetUnit}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {new Date(ann.createdAtMs).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))
            )
          ) : (
            <>
              {activeTab === 'all' && announcements.length > 0 && (
                <div className="p-3.5 rounded-xl bg-[#0E224C] border border-sky-500/40 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-300">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Platform Announcement · {announcements[0].targetUnit}</span>
                  </div>
                  <p className="text-xs font-bold text-white">{announcements[0].title}</p>
                  <p className="text-xs text-blue-100/80 leading-relaxed">{announcements[0].message}</p>
                </div>
              )}

              {filteredPersonal.length === 0 ? (
                <div className="p-8 text-center bg-[#0B1B3B] rounded-xl border border-blue-800/60 space-y-2">
                  <p className="text-xs text-blue-200/75">
                    {activeTab === 'unread'
                      ? 'All caught up! No unread alerts.'
                      : 'No alerts yet. Complete a quiz or test a circuit to receive progress alerts.'}
                  </p>
                </div>
              ) : (
                filteredPersonal.map((alert) => {
                  const Icon =
                    alert.severity === 'success'
                      ? Award
                      : alert.severity === 'urgent' || alert.severity === 'warning'
                      ? AlertTriangle
                      : Info;
                  const iconColor =
                    alert.severity === 'success'
                      ? 'text-emerald-400'
                      : alert.severity === 'urgent'
                      ? 'text-rose-400'
                      : alert.severity === 'warning'
                      ? 'text-amber-400'
                      : 'text-sky-400';

                  return (
                    <div
                      key={alert.id}
                      className={`p-4 rounded-xl border transition-colors space-y-2 ${
                        alert.isRead
                          ? 'bg-[#0B1B3B] border-blue-800/60'
                          : 'bg-[#0F244D] border-sky-400/60 shadow-md'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} />
                          <div className="min-w-0">
                            <h3 className="text-xs font-bold text-white">
                              {alert.title}
                            </h3>
                            <p className="text-xs text-blue-100/80 mt-1 leading-relaxed">
                              {alert.message}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => void deleteAlert(alert.id)}
                          className="p-1 text-blue-300/60 hover:text-rose-400 rounded transition-colors cursor-pointer shrink-0"
                          title="Delete alert"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1 text-[11px] text-blue-300/70">
                        <div className="flex items-center gap-1.5">
                          <span className="capitalize">{alert.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {new Date(alert.createdAtMs).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          {!alert.isRead && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-sky-300 font-semibold">New</span>
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          {alert.actionView && (
                            <button
                              type="button"
                              onClick={() => {
                                void markAlertRead(alert.id);
                                onNavigateView(alert.actionView);
                                setIsNotificationsOpen(false);
                              }}
                              className="text-sky-300 hover:text-sky-200 font-semibold cursor-pointer"
                            >
                              Open Module
                            </button>
                          )}
                          {!alert.isRead && (
                            <button
                              type="button"
                              onClick={() => void markAlertRead(alert.id)}
                              className="text-blue-200 hover:text-white font-medium cursor-pointer"
                            >
                              Mark read
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export const ToastNotificationStack: React.FC<{
  onNavigateView: (view: any) => void;
}> = ({ onNavigateView }) => {
  const { toasts, dismissToast } = useLearning();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        const Icon =
          toast.severity === 'success'
            ? CheckCircle2
            : toast.severity === 'urgent' || toast.severity === 'warning'
            ? AlertTriangle
            : Info;
        const accent =
          toast.severity === 'success'
            ? 'text-emerald-400'
            : toast.severity === 'urgent'
            ? 'text-rose-400'
            : toast.severity === 'warning'
            ? 'text-amber-400'
            : 'text-sky-400';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto bg-[#0B1B3B] border border-blue-700/70 rounded-xl shadow-2xl p-3.5 flex items-start gap-3 text-slate-100"
          >
            <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${accent}`} />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white">{toast.title}</p>
              <p className="text-xs text-blue-100/80 mt-0.5 leading-snug">{toast.message}</p>
              {toast.actionView && (
                <button
                  type="button"
                  onClick={() => {
                    onNavigateView(toast.actionView);
                    dismissToast(toast.id);
                  }}
                  className="mt-1.5 text-[11px] font-semibold text-sky-300 hover:underline cursor-pointer"
                >
                  View Details
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="p-1 text-blue-300/70 hover:text-white rounded cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
