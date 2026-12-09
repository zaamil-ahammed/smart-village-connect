import React from 'react';
import { CheckCheck } from 'lucide-react';
import { WorkspaceLayout } from '../components/Layout';
import { useStore } from '../context/StoreContext';

export const NotificationsPage: React.FC = () => {
  const { notifications, unreadNotificationsCount, markNotificationRead, markAllNotificationsRead, t } = useStore();

  return (
    <WorkspaceLayout title={t('notifications')}>
      <div className="space-y-6">
        <div className="pb-6 border-b border-slate-200 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{t('notifications')}</h1>
            <p className="text-sm text-slate-600 mt-1">
              Automatic updates triggered whenever an issue, blood request, job application, or service booking changes status.
            </p>
          </div>
          {unreadNotificationsCount > 0 && (
            <button
              type="button"
              onClick={() => void markAllNotificationsRead()}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              <CheckCheck className="w-4 h-4 text-emerald-700" />
              <span>{t('markAllRead')}</span>
            </button>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {notifications.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No notifications yet. Status updates will appear here automatically.
            </div>
          ) : (
            notifications.map(n => (
              <div
                key={n.id}
                className={`p-5 flex items-start justify-between gap-4 ${
                  n.read_status ? 'bg-white' : 'bg-emerald-50/40'
                }`}
              >
                <div className="space-y-1">
                  <div className="text-sm font-medium text-slate-900">{n.message}</div>
                  <div className="text-xs text-slate-500 font-mono-num capitalize">
                    {n.event_type} · {new Date(n.timestamp).toLocaleString()} · {n.read_status ? 'Read' : 'Unread'}
                  </div>
                </div>
                {!n.read_status && (
                  <button
                    type="button"
                    onClick={() => void markNotificationRead(n.id)}
                    className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap cursor-pointer"
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </WorkspaceLayout>
  );
};
