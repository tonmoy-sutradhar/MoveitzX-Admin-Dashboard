// app/(main)/(dashboard)/(admin)/admin/user-management/page.tsx
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Orbitron, Jura } from "next/font/google";
import { FiSearch, FiX } from "react-icons/fi";
import Pagination from "../../../../../Components/Common/Pagination";
import QueryError from "../../../../../Components/Common/QueryError";
import { useDebouncedValue } from "../../../../../hooks/useDebouncedValue";
import { getErrorMessage } from "../../../../../lib/apiError";
import { formatDate, humanize, initialsOf } from "../../../../../lib/format";
import { photoUrl } from "../../../../../redux/api/baseUrl";
import {
  useGetUserDetailsQuery,
  useGetUsersQuery,
  useUpdateUserStatusMutation,
  type SubscriptionStatus,
  type UserRow,
  type UserStatusFilter,
} from "../../../../../redux/fetures/userManagement/userManagementApi";

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-orbitron",
});

const jura = Jura({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jura",
});

// ─── Config ───
const PAGE_SIZE = 10;

const FILTERS: { value: UserStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
];

const subscriptionLabel: Record<SubscriptionStatus, string> = {
  none: "No Plan",
  trialing: "Free Trial",
  active: "Active",
  grace_period: "Grace Period",
  expired: "Expired",
};

// ─── Styles ───
const avatarTones = [
  "border-[#5c2a3b] bg-[#34161f] text-[#c8956a]",
  "border-[#1f4a3a] bg-[#0f2a22] text-[#2bb27a]",
  "border-[#1f3a6e] bg-[#121f3d] text-[#3b6fe0]",
  "border-[#5a3d14] bg-[#2d2010] text-[#e0861e]",
  "border-[#3b2a72] bg-[#231845] text-[#7a4be0]",
];

/** Same user, same colour, on every page. */
const toneOf = (id: string) => avatarTones[parseInt(id.slice(-4), 16) % avatarTones.length];

const statusOf = (user: Pick<UserRow, "isSuspended" | "subscriptionStatus">) => {
  if (user.isSuspended) return { label: "Suspended", color: "text-[#e5675d]", badge: "bg-[#e5675d]/10 text-[#e5675d]" };
  const label = subscriptionLabel[user.subscriptionStatus] ?? humanize(user.subscriptionStatus);
  return ["active", "trialing", "grace_period"].includes(user.subscriptionStatus)
    ? { label, color: "text-[#10b981]", badge: "bg-[#10b981]/10 text-[#10b981]" }
    : { label, color: "text-[#6b7280]", badge: "bg-white/5 text-[#8a8f98]" };
};

// 19px left padding, then columns that start at the design's x positions
const grid = "grid grid-cols-[334fr_363fr_305fr_134fr] items-center pl-[19px]";

// ─── Small pieces ───
const Detail = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-[10px] border border-[#262626] bg-[#1a1a1a] px-3 py-[10px]">
    <p className="m-0 text-[10px] font-bold uppercase leading-3 tracking-[0.6px] text-[#7b8696]">
      {label}
    </p>
    <p className="m-0 mt-1 truncate text-[13px] font-semibold leading-4 text-white">{value}</p>
  </div>
);

const Avatar = ({ user, className }: { user: UserRow; className: string }) => {
  const photo = photoUrl(user.image);
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden border font-bold ${toneOf(user.id)} ${className}`}
    >
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" className="h-full w-full object-cover" />
      ) : (
        initialsOf(user.fullName)
      )}
    </span>
  );
};

// ─── User details modal ───
const UserModal = ({ user, onClose }: { user: UserRow; onClose: () => void }) => {
  const { data: details, error, refetch } = useGetUserDetailsQuery(user.id, {
    refetchOnMountOrArgChange: true,
  });
  const [updateStatus, { isLoading: updating, error: updateError }] = useUpdateUserStatusMutation();
  const closeRef = useRef<HTMLButtonElement>(null);

  // the details are newer than the row that was clicked
  const isSuspended = details?.profile.isSuspended ?? user.isSuspended;
  const status = statusOf({
    isSuspended,
    subscriptionStatus: details?.subscription.status ?? user.subscriptionStatus,
  });

  // Esc to close, lock page scroll, focus the close button
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-4"
      onClick={onClose}
    >
      <style>{`
        @keyframes modalIn {
          from { opacity: 0; transform: translateY(8px) scale(.98); }
          to { opacity: 1; transform: none; }
        }
        .modal-in { animation: modalIn .18s ease-out both; }
        @media (prefers-reduced-motion: reduce) { .modal-in { animation: none; } }
      `}</style>

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="modal-in w-full max-w-[420px] rounded-[18px] border border-[#d6a06f]/40 bg-[#131313] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.6)]"
      >
        {/* Header */}
        <div className="flex items-start gap-3">
          <Avatar user={user} className="h-[48px] w-[48px] rounded-[12px] text-[15px]" />
          <div className="min-w-0 flex-1">
            <h2
              id="user-modal-title"
              className="m-0 truncate font-[family-name:var(--font-orbitron)] text-[18px] font-bold leading-5 text-white"
            >
              {user.fullName}
            </h2>
            <p className="m-0 mt-[2px] truncate text-[13px] font-medium leading-4 text-[#8a8a8a]">
              {user.email}
            </p>
            <span
              className={`mt-2 inline-block rounded-[5px] px-2 py-[3px] text-[11px] font-bold leading-3 ${status.badge}`}
            >
              {status.label}
            </span>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-[#2a2a2e] bg-[#1f1f23] p-0 text-[#9a9a9a] transition-colors hover:text-white"
          >
            <FiX size={15} />
          </button>
        </div>

        {/* Details */}
        {details ? (
          <div className="mt-5 grid grid-cols-2 gap-[10px]">
            <Detail label="User ID" value={`#${user.id.slice(-6).toUpperCase()}`} />
            <Detail label="Phone" value={details.profile.phoneNumber || "—"} />
            <Detail label="Plan" value={details.subscription.plan ? humanize(details.subscription.plan) : "—"} />
            <Detail
              label={details.subscription.willRenew ? "Renews" : "Expires"}
              value={formatDate(details.subscription.expiresAt)}
            />
            <Detail label="Joined" value={formatDate(details.profile.joinedAt)} />
            <Detail label="Goal" value={details.onboarding.goals.map(humanize).join(", ") || "—"} />
            <Detail label="API requests" value={details.activity.aiRequests.toLocaleString("en-US")} />
            <Detail label="Meals logged" value={details.activity.mealsLogged.toLocaleString("en-US")} />
          </div>
        ) : error ? (
          <QueryError error={error} onRetry={refetch} />
        ) : (
          <p className="m-0 py-10 text-center text-[13px] text-[#6a6a6a]">Loading…</p>
        )}

        {updateError && (
          <p role="alert" className="m-0 mt-4 text-[12px] text-[#e5675d]">
            {getErrorMessage(updateError)}
          </p>
        )}

        {/* Actions */}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-[38px] cursor-pointer rounded-[8px] border border-[#2a2a2e] bg-[#1f1f23] px-5 text-[13px] font-semibold text-[#b8b8b8] transition-colors hover:text-white"
          >
            Close
          </button>
          <button
            type="button"
            disabled={updating}
            onClick={() => updateStatus({ userId: user.id, isSuspended: !isSuspended })}
            className={`h-[38px] cursor-pointer rounded-[8px] px-5 text-[13px] font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
              isSuspended
                ? "border-none bg-gradient-to-br from-[#f2cba3] via-[#cf9d73] to-[#a2704a] text-white hover:brightness-110"
                : "border border-[#e5675d]/40 bg-[#e5675d]/10 text-[#e5675d] hover:bg-[#e5675d]/20"
            }`}
          >
            {updating ? "Saving..." : isSuspended ? "Activate user" : "Suspend user"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Page ───
const Page = () => {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<UserStatusFilter>("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<UserRow | null>(null);
  const closeModal = useCallback(() => setSelected(null), []);

  const search = useDebouncedValue(query.trim());
  const { data, error, isFetching, refetch } = useGetUsersQuery(
    { search, status: filter, page, limit: PAGE_SIZE },
    { refetchOnMountOrArgChange: true }
  );
  const users = data?.users ?? [];

  return (
    <div
      className={`${orbitron.variable} ${jura.variable} min-h-screen bg-[#101010] px-[25px] pb-[43px] pt-[22px] font-[family-name:var(--font-jura)]`}
    >
      {/* ── Heading ── */}
      <h1 className="m-0 font-[family-name:var(--font-orbitron)] text-[26px] font-bold leading-[32px] tracking-[0.3px] text-white">
        Users
      </h1>
      <p className="m-0 mt-1 text-[12px] font-medium leading-[16px] text-[#7a7a7a]">
        Manage MoveitzX users and their accounts.
      </p>

      {/* ── Search + filters ── */}
      <div className="mt-[26px] flex items-center gap-[9px]">
        <div className="relative h-[36px] flex-1">
          <FiSearch
            size={14}
            className="pointer-events-none absolute left-[17px] top-1/2 -translate-y-1/2 text-[#4a4a4a]"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search users..."
            aria-label="Search users"
            className="h-full w-full rounded-[10px] border border-[#2a2a2a] bg-[#171717] pl-[36px] pr-3 text-[13px] font-medium text-white outline-none transition placeholder:text-[#555] focus:border-[#d6a06f]/60"
          />
        </div>

        {FILTERS.map((f) => {
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              onClick={() => {
                setFilter(f.value);
                setPage(1);
              }}
              aria-pressed={active}
              className={`h-[36px] cursor-pointer rounded-[8px] px-[16px] text-[12px] transition-colors ${
                active
                  ? "border border-[#d6a06f] bg-[#d6a06f] font-bold text-white"
                  : "border border-[#2a2a2a] bg-[#181818] font-semibold text-[#9a9a9a] hover:text-white"
              }`}
            >
              {f.label}
              {data && ` (${data.counts[f.value]})`}
            </button>
          );
        })}
      </div>

      {/* ── Table ── */}
      <div className="mt-[15px] overflow-hidden rounded-[14px] border border-[#2a2a2a] bg-[#161616]">
        <div className="overflow-x-auto">
          <div className="min-w-[860px]">
            {/* Head */}
            <div
              className={`${grid} h-[36px] border-b border-[#2a2a2a] text-[11px] font-bold uppercase tracking-[0.7px] text-[#d0d0d0]`}
            >
              <span>User</span>
              <span>Email</span>
              <span>Subscription Status</span>
              <span>Action</span>
            </div>

            {/* Body */}
            {error ? (
              <QueryError error={error} onRetry={refetch} />
            ) : !data ? (
              <div className="flex h-[52px] items-center justify-center text-[13px] font-medium text-[#6a6a6a]">
                Loading…
              </div>
            ) : users.length === 0 ? (
              <div className="flex h-[52px] items-center justify-center text-[13px] font-medium text-[#6a6a6a]">
                No users found.
              </div>
            ) : (
              users.map((user, i) => (
                <div
                  key={user.id}
                  className={`${grid} h-[52px] transition-opacity ${isFetching ? "opacity-60" : ""} ${
                    i !== users.length - 1 ? "border-b border-[#232323]" : ""
                  }`}
                >
                  {/* User */}
                  <div className="flex min-w-0 items-center gap-2">
                    <Avatar user={user} className="h-[28px] w-[28px] rounded-[7px] text-[10px]" />
                    <span className="truncate pr-3 text-[13px] font-bold text-white">{user.fullName}</span>
                  </div>

                  {/* Email */}
                  <span className="truncate pr-3 text-[13px] font-medium text-[#8a8a8a]">{user.email}</span>

                  {/* Status */}
                  <span className={`pl-[7px] text-[12px] font-bold ${statusOf(user).color}`}>
                    {statusOf(user).label}
                  </span>

                  {/* Action */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setSelected(user)}
                      aria-haspopup="dialog"
                      className="inline-flex h-[28px] w-[52px] cursor-pointer items-center justify-center rounded-[6px] border border-[#333] bg-[#262626] p-0 text-[12px] font-bold text-[#cfcfcf] transition-colors hover:border-[#d6a06f]/60 hover:text-white"
                    >
                      View
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {data && <Pagination page={page} totalPages={data.totalPages} onChange={setPage} />}

      {selected && <UserModal user={selected} onClose={closeModal} />}
    </div>
  );
};

export default Page;
