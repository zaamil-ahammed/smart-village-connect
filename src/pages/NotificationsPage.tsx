import React from 'react';
import { CheckCheck } from 'lucide-react';
import { WorkspaceLayout } from '../components/Layout';
import { useStore } from '../context/StoreContext';

export const NotificationsPage: React.FC = () => {
  const { notifications, unreadNotificationsCount, markNotificationRead, markAllNotificationsRead, t } = useStore();

  return (
    <WorkspaceLayout title={t('notifications')}>
      <div className="space-y-6">
        <div className="pb-6 border-b border-[#E2E4DC] flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#18201A]">{t('notifications')}</h1>
            <p className="text-sm text-[#556157] mt-1">
              Updates on your community issues, blood requests, job applications, and service bookings.
            </p>
          </div>
          {unreadNotificationsCount > 0 && (
            <button
              type="button"
              onClick={() => void markAllNotificationsRead()}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#E2E4DC] bg-white text-xs font-semibold text-[#18201A] hover:bg-[#F2F4EE] cursor-pointer"
            >
              <CheckCheck className="w-4 h-4 text-[#14532D]" />
              <span>{t('markAllRead')}</span>
            </button>
          )}
        </div>

        <div className="bg-white border border-[#E2E4DC] rounded-xl divide-y divide-[#E2E4DC]">
          {notifications.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#556157]">
              No notifications yet. Status updates will appear here as requests progress.
            </div>
          ) : (
            notifications.map(n => (
              <div
                key={n.id}
                className={`p-5 flex items-start justify-between gap-4 ${
                  n.read_status ? 'bg-white' : 'bg-[#EEF5F0]/55'
                }`}
              >
                <div className="space-y-1">
                  <div className="text-sm font-medium text-[#18201A]">{n.message}</div>
                  <div className="text-xs text-[#556157] font-mono-num capitalize">
                    {n.event_type} · {new Date(n.timestamp).toLocaleString()} · {n.read_status ? 'Read' : 'Unread'}
                  </div>
                </div>
                {!n.read_status && (
                  <button
                    type="button"
                    onClick={() => void markNotificationRead(n.id)}
                    className="text-xs font-semibold text-[#14532D] hover:underline whitespace-nowrap cursor-pointer"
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
