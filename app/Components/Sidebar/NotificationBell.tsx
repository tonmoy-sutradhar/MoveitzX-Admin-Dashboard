// app/Components/Sidebar/NotificationBell.tsx
"use client";

import React, { useState } from "react";
import { FiBell } from "react-icons/fi";
import QueryError from "../Common/QueryError";
import { getErrorMessage } from "../../lib/apiError";
import { timeAgo } from "../../lib/format";
import {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAllNotificationsReadMutation,
} from "../../redux/fetures/notifications/notificationsApi";

const NotificationPanel = () => {
  const { data, error, isLoading, refetch } = useGetNotificationsQuery(
    { page: 1, limit: 10 },
    { refetchOnMountOrArgChange: true }
  );
  const [markAllRead, { isLoading: marking, error: markError }] = useMarkAllNotificationsReadMutation();

  return (
    <div className="absolute right-0 top-full z-20 mt-2 w-[300px] overflow-hidden rounded-[10px] border border-[#2a2a2a] bg-[#161616] shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
      <div className="flex h-[40px] items-center justify-between border-b border-[#2a2a2a] px-3">
        <span className="text-[12px] font-medium text-white">Notifications</span>
        {Boolean(data?.unreadCount) && (
          <button
            type="button"
            disabled={marking}
            onClick={() => markAllRead()}
            className="cursor-pointer border-none bg-transparent p-0 text-[11px] text-[#d6a06f] disabled:opacity-60"
          >
            Mark all read
          </button>
        )}
      </div>

      {markError && <p className="m-0 px-3 pt-2 text-[11px] text-[#e5675d]">{getErrorMessage(markError)}</p>}

      {!data && error ? (
        <QueryError error={error} onRetry={refetch} />
      ) : isLoading || !data ? (
        <p className="m-0 px-3 py-6 text-center text-[12px] text-[#6a6a6a]">Loading…</p>
      ) : data.notifications.length === 0 ? (
        <p className="m-0 px-3 py-6 text-center text-[12px] text-[#6a6a6a]">No notifications yet.</p>
      ) : (
        <ul className="m-0 max-h-[320px] list-none overflow-y-auto p-0">
          {data.notifications.map((n) => (
            <li key={n.id} className={`border-b border-[#232323] px-3 py-[10px] ${n.isRead ? "" : "bg-[#d6a06f]/10"}`}>
              {n.title && <p className="m-0 text-[12px] font-medium leading-4 text-white">{n.title}</p>}
              <p className="m-0 mt-[2px] text-[11px] leading-4 text-[#9a9a9a]">{n.content}</p>
              <p className="m-0 mt-[2px] text-[10px] leading-[14px] text-[#5a5a5a]">{timeAgo(n.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const { data: unread = 0 } = useGetUnreadCountQuery(undefined, { pollingInterval: 60_000 });

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        aria-expanded={open}
        className="relative flex h-9 w-[37px] cursor-pointer items-center justify-center rounded-[8px] border border-[#2a2a2a] bg-[#1a1a1a] p-0 text-[#9a9a9a] transition-colors hover:text-white"
      >
        <FiBell size={16} />
        {unread > 0 && (
          <span className="absolute right-[11px] top-[8px] h-[5px] w-[5px] rounded-full bg-[#ff3b6b]" />
        )}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <NotificationPanel />
        </>
      )}
    </div>
  );
};

export default NotificationBell;
