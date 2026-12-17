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
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full flex flex-col border-l border-slate-200 shadow-2xl text-slate-900">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-white text-slate-900 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center">
              <Bell className="w-4 h-4 text-amber-600" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Alert Notifications</h2>
              <p className="text-[11px] text-slate-500 tabular-nums">
                {unreadAlertsCount} unread · {announcements.length} announcements
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsNotificationsOpen(false)}
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            title="Close notifications"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Browser Push Opt-In & Actions Bar */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => void toggleBrowserAlerts()}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                profile.browserAlertsEnabled
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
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
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{showComposer ? 'Hide Composer' : 'Send Alert'}</span>
            </button>
          </div>

          {/* Filter Segmented Tabs */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg">
              {(['all', 'unread', 'broadcasts'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer capitalize ${
                    activeTab === tab
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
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
                className="text-xs font-semibold text-blue-700 hover:text-blue-800 flex items-center gap-1 cursor-pointer whitespace-nowrap"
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
            className="p-4 bg-white border-b border-slate-200 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">
                Compose Alert Notification
              </span>
              {isAdmin && (
                <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md text-[11px] border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setComposerMode('personal')}
                    className={`px-2 py-0.5 rounded font-medium cursor-pointer ${
                      composerMode === 'personal'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Personal Alert
                  </button>
                  <button
                    type="button"
                    onClick={() => setComposerMode('broadcast')}
                    className={`px-2 py-0.5 rounded font-medium cursor-pointer ${
                      composerMode === 'broadcast'
                        ? 'bg-sky-600 text-white shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Broadcast All
                  </button>
                </div>
              )}
            </div>

            {!user && (
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-[11px] text-slate-600">
                <span>Sign in with Google for cloud cross-device sync.</span>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="text-blue-700 font-semibold hover:underline cursor-pointer shrink-0"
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
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />

            <textarea
              rows={2}
              value={alertMessage}
              onChange={(e) => setAlertMessage(e.target.value)}
              placeholder="Write your alert message or exam notification..."
              maxLength={600}
              required
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
            />

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <select
                  value={alertSeverity}
                  onChange={(e) => setAlertSeverity(e.target.value as any)}
                  className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none"
                >
                  <option value="info">Info Notice</option>
                  <option value="warning">Study Reminder</option>
                  <option value="urgent">Exam Urgent</option>
                </select>

                {composerMode === 'broadcast' && isAdmin && (
                  <select
                    value={targetUnit}
                    onChange={(e) => setTargetUnit(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none"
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
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {sending
                  ? 'Sending...'
                  : composerMode === 'broadcast' && isAdmin
                  ? 'Broadcast to All'
                  : 'Send Alert'}
              </button>
            </div>

            {composerStatus && (
              <p className="text-[11px] text-emerald-700 font-medium">{composerStatus}</p>
            )}
          </form>
        )}

        {/* Alert Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
          {activeTab === 'broadcasts' ? (
            announcements.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-xl border border-slate-200 text-xs text-slate-500">
                No platform announcements posted yet.
              </div>
            ) : (
              announcements.map((ann) => (
                <div
                  key={ann.id}
                  className="p-4 rounded-xl bg-white border border-slate-200 space-y-2 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Megaphone className="w-4 h-4 text-blue-600 shrink-0" />
                      <h3 className="text-xs font-bold text-slate-900">{ann.title}</h3>
                    </div>
                    <span className="text-[11px] font-medium text-slate-500 shrink-0">
                      {ann.priority === 'urgent'
                        ? 'Urgent'
                        : ann.priority === 'exam'
                        ? 'Exam Alert'
                        : 'Notice'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{ann.message}</p>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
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
                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-700">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Platform Announcement · {announcements[0].targetUnit}</span>
                  </div>
                  <p className="text-xs font-bold text-slate-900">{announcements[0].title}</p>
                  <p className="text-xs text-slate-700 leading-relaxed">{announcements[0].message}</p>
                </div>
              )}

              {filteredPersonal.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-xl border border-slate-200 space-y-2">
                  <p className="text-xs text-slate-500">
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
                      ? 'text-emerald-600'
                      : alert.severity === 'urgent'
                      ? 'text-rose-600'
                      : alert.severity === 'warning'
                      ? 'text-amber-600'
                      : 'text-blue-600';

                  return (
                    <div
                      key={alert.id}
                      className={`p-4 rounded-xl border transition-colors space-y-2 ${
                        alert.isRead
                          ? 'bg-white border-slate-200'
                          : 'bg-blue-50/70 border-blue-300 shadow-xs'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} />
                          <div className="min-w-0">
                            <h3 className="text-xs font-bold text-slate-900">
                              {alert.title}
                            </h3>
                            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                              {alert.message}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => void deleteAlert(alert.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer shrink-0"
                          title="Delete alert"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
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
                              <span className="text-blue-700 font-semibold">New</span>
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
                              className="text-blue-700 hover:text-blue-800 font-semibold cursor-pointer"
                            >
                              Open Module
                            </button>
                          )}
                          {!alert.isRead && (
                            <button
                              type="button"
                              onClick={() => void markAlertRead(alert.id)}
                              className="text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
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
            ? 'text-emerald-600'
            : toast.severity === 'urgent'
            ? 'text-rose-600'
            : toast.severity === 'warning'
            ? 'text-amber-600'
            : 'text-blue-600';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto bg-white border border-slate-200 rounded-xl shadow-lg p-3.5 flex items-start gap-3 text-slate-900"
          >
            <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${accent}`} />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900">{toast.title}</p>
              <p className="text-xs text-slate-600 mt-0.5 leading-snug">{toast.message}</p>
              {toast.actionView && (
                <button
                  type="button"
                  onClick={() => {
                    onNavigateView(toast.actionView);
                    dismissToast(toast.id);
                  }}
                  className="mt-1.5 text-[11px] font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                  View Details
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
