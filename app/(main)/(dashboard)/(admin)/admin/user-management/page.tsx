// app/(main)/(dashboard)/(admin)/admin/user-management/page.tsx
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Orbitron, Jura } from "next/font/google";
import { FiSearch, FiX } from "react-icons/fi";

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

// ─── Types ───
type Status = "Active" | "Deactivate" | "Free Trial";
type Filter = "All" | "Active" | "Suspended";
type Tone = "copper" | "green" | "blue" | "orange" | "purple";

interface User {
  id: string;
  name: string;
  email: string;
  status: Status;
  tone: Tone;
  phone: string;
  plan: string;
  joined: string;
  lastActive: string;
  apiRequests: number;
}

// ─── Data (replace with API data) ───
const initialUsers: User[] = [
  { id: "1", name: "Alex Morgan", email: "alex@email.com", status: "Active", tone: "copper", phone: "+1 202 555 0147", plan: "Pro", joined: "Jan 12, 2026", lastActive: "2 hours ago", apiRequests: 18420 },
  { id: "2", name: "Ryan Cooper", email: "ryan@email.com", status: "Active", tone: "green", phone: "+1 202 555 0193", plan: "Pro", joined: "Feb 03, 2026", lastActive: "Yesterday", apiRequests: 9310 },
  { id: "3", name: "James Wilson", email: "james@email.com", status: "Deactivate", tone: "blue", phone: "+1 202 555 0171", plan: "Basic", joined: "Mar 21, 2026", lastActive: "3 weeks ago", apiRequests: 1275 },
  { id: "4", name: "Sarah Chen", email: "sarah@email.com", status: "Free Trial", tone: "orange", phone: "+1 202 555 0126", plan: "Free Trial", joined: "Nov 14, 2026", lastActive: "5 minutes ago", apiRequests: 340 },
  { id: "5", name: "Marcus Reed", email: "marcus@email.com", status: "Active", tone: "purple", phone: "+1 202 555 0158", plan: "Enterprise", joined: "Apr 09, 2026", lastActive: "Today", apiRequests: 52960 },
];

const FILTERS: Filter[] = ["All", "Active", "Suspended"];

// ─── Styles ───
const avatarTone: Record<Tone, string> = {
  copper: "border-[#5c2a3b] bg-[#34161f] text-[#c8956a]",
  green: "border-[#1f4a3a] bg-[#0f2a22] text-[#2bb27a]",
  blue: "border-[#1f3a6e] bg-[#121f3d] text-[#3b6fe0]",
  orange: "border-[#5a3d14] bg-[#2d2010] text-[#e0861e]",
  purple: "border-[#3b2a72] bg-[#231845] text-[#7a4be0]",
};

const statusColor: Record<Status, string> = {
  Active: "text-[#10b981]",
  "Free Trial": "text-[#10b981]",
  Deactivate: "text-[#6b7280]",
};

const statusBadge: Record<Status, string> = {
  Active: "bg-[#10b981]/10 text-[#10b981]",
  "Free Trial": "bg-[#10b981]/10 text-[#10b981]",
  Deactivate: "bg-white/5 text-[#8a8f98]",
};

// 19px left padding, then columns that start at the design's x positions
const grid = "grid grid-cols-[334fr_363fr_305fr_134fr] items-center pl-[19px]";

const initialsOf = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

// ─── Small pieces ───
const Detail = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-[10px] border border-[#262626] bg-[#1a1a1a] px-3 py-[10px]">
    <p className="m-0 text-[10px] font-bold uppercase leading-3 tracking-[0.6px] text-[#7b8696]">
      {label}
    </p>
    <p className="m-0 mt-1 truncate text-[13px] font-semibold leading-4 text-white">{value}</p>
  </div>
);

// ─── Page ───
const Page = () => {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const selected = users.find((u) => u.id === selectedId) ?? null;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      const matchesFilter =
        filter === "All" ||
        (filter === "Active" && u.status === "Active") ||
        (filter === "Suspended" && u.status === "Deactivate");
      const matchesQuery =
        !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [users, query, filter]);

  // Esc to close, lock page scroll, focus the close button while the modal is open
  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedId(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [selectedId]);

  const toggleStatus = (id: string) => {
    // TODO: call your API to activate / deactivate the user
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: u.status === "Deactivate" ? "Active" : "Deactivate" } : u
      )
    );
  };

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
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search users..."
            aria-label="Search users"
            className="h-full w-full rounded-[10px] border border-[#2a2a2a] bg-[#171717] pl-[36px] pr-3 text-[13px] font-medium text-white outline-none transition placeholder:text-[#555] focus:border-[#d6a06f]/60"
          />
        </div>

        {FILTERS.map((f) => {
          const active = filter === f;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={active}
              className={`h-[36px] cursor-pointer rounded-[8px] px-[16px] text-[12px] transition-colors ${
                active
                  ? "border border-[#d6a06f] bg-[#d6a06f] font-bold text-white"
                  : "border border-[#2a2a2a] bg-[#181818] font-semibold text-[#9a9a9a] hover:text-white"
              }`}
            >
              {f}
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
            {visible.length === 0 ? (
              <div className="flex h-[52px] items-center justify-center text-[13px] font-medium text-[#6a6a6a]">
                No users found.
              </div>
            ) : (
              visible.map((user, i) => (
                <div
                  key={user.id}
                  className={`${grid} h-[52px] ${
                    i !== visible.length - 1 ? "border-b border-[#232323]" : ""
                  }`}
                >
                  {/* User */}
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[7px] border text-[10px] font-bold ${avatarTone[user.tone]}`}
                    >
                      {initialsOf(user.name)}
                    </span>
                    <span className="text-[13px] font-bold text-white">{user.name}</span>
                  </div>

                  {/* Email */}
                  <span className="text-[13px] font-medium text-[#8a8a8a]">{user.email}</span>

                  {/* Status */}
                  <span className={`pl-[7px] text-[12px] font-bold ${statusColor[user.status]}`}>
                    {user.status}
                  </span>

                  {/* Action */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setSelectedId(user.id)}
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

      {/* ── User details modal ── */}
      {selected && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-4"
          onClick={() => setSelectedId(null)}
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
              <span
                className={`flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[12px] border text-[15px] font-bold ${avatarTone[selected.tone]}`}
              >
                {initialsOf(selected.name)}
              </span>
              <div className="min-w-0 flex-1">
                <h2
                  id="user-modal-title"
                  className="m-0 truncate font-[family-name:var(--font-orbitron)] text-[18px] font-bold leading-5 text-white"
                >
                  {selected.name}
                </h2>
                <p className="m-0 mt-[2px] truncate text-[13px] font-medium leading-4 text-[#8a8a8a]">
                  {selected.email}
                </p>
                <span
                  className={`mt-2 inline-block rounded-[5px] px-2 py-[3px] text-[11px] font-bold leading-3 ${statusBadge[selected.status]}`}
                >
                  {selected.status}
                </span>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-[#2a2a2e] bg-[#1f1f23] p-0 text-[#9a9a9a] transition-colors hover:text-white"
              >
                <FiX size={15} />
              </button>
            </div>

            {/* Details */}
            <div className="mt-5 grid grid-cols-2 gap-[10px]">
              <Detail label="User ID" value={`#${selected.id.padStart(4, "0")}`} />
              <Detail label="Phone" value={selected.phone} />
              <Detail label="Plan" value={selected.plan} />
              <Detail label="Joined" value={selected.joined} />
              <Detail label="API requests" value={selected.apiRequests.toLocaleString("en-US")} />
              <Detail label="Last active" value={selected.lastActive} />
            </div>

            {/* Actions */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="h-[38px] cursor-pointer rounded-[8px] border border-[#2a2a2e] bg-[#1f1f23] px-5 text-[13px] font-semibold text-[#b8b8b8] transition-colors hover:text-white"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => toggleStatus(selected.id)}
                className={`h-[38px] cursor-pointer rounded-[8px] px-5 text-[13px] font-bold transition ${
                  selected.status === "Deactivate"
                    ? "border-none bg-gradient-to-br from-[#f2cba3] via-[#cf9d73] to-[#a2704a] text-white hover:brightness-110"
                    : "border border-[#e5675d]/40 bg-[#e5675d]/10 text-[#e5675d] hover:bg-[#e5675d]/20"
                }`}
              >
                {selected.status === "Deactivate" ? "Activate user" : "Deactivate user"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Page;