// app/(main)/(dashboard)/(admin)/admin/settings/page.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { IconType } from "react-icons";
import {
  FiCamera,
  FiCheck,
  FiEdit2,
  FiFileText,
  FiHelpCircle,
  FiInfo,
  FiLock,
  FiLogOut,
  FiMail,
  FiShield,
  FiUser,
} from "react-icons/fi";
// import { disconnectSocket } from "@/lib/socket";

// ─── Types ───
type Tab = "profile" | "password" | "support" | "legal" | "privacy";

interface ProfileData {
  name: string;
  email: string;
  phone: string;
  role: string;
  status: string;
  lastLogin: string;
  created: string;
}

// ─── Static data (replace with API data) ───
const initialProfile: ProfileData = {
  name: "Admin User",
  email: "admin@valettrash.com",
  phone: "(512) 555-0100",
  role: "System Administrator",
  status: "Active",
  lastLogin: "Today, 9:42 AM",
  created: "Jan 12, 2026",
};

const navItems: { key: Tab; label: string; icon: IconType }[] = [
  { key: "profile", label: "Profile", icon: FiUser },
  { key: "password", label: "Change Password", icon: FiLock },
  { key: "support", label: "Support & Help", icon: FiHelpCircle },
  { key: "legal", label: "Legal & Information", icon: FiFileText },
  { key: "privacy", label: "Privacy Policy", icon: FiShield },
];

const passwordRules: { label: string; test: (v: string) => boolean }[] = [
  { label: "Minimum 8 characters", test: (v) => v.length >= 8 },
  { label: "At least one uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { label: "At least one lowercase letter", test: (v) => /[a-z]/.test(v) },
  { label: "At least one number", test: (v) => /\d/.test(v) },
  { label: "At least one special character", test: (v) => /[^A-Za-z0-9]/.test(v) },
];

// ─── Styles ───
const cardClass = "rounded-[16px] border border-[#dcdcdc] bg-white";
const titleClass = "m-0 text-[16px] font-bold leading-[20px] text-[#1a1a1a]";
const labelClass = "block text-[11px] font-bold leading-[14px] text-[#666]";
const inputClass =
  "mt-[5px] block h-[36px] w-full rounded-[8px] border border-[#dcdcdc] bg-white px-[11px] text-[13px] text-[#1a1a1a] outline-none transition placeholder:text-[#999] focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20 read-only:cursor-not-allowed read-only:bg-[#f1f1f1]";
const outlineBtn =
  "flex h-[30px] cursor-pointer items-center justify-center gap-[7px] rounded-[8px] border border-[#dcdcdc] bg-white px-[15px] text-[12px] font-bold text-[#1a1a1a] transition-colors hover:bg-[#f4f4f4]";
const primaryBtn =
  "flex h-[30px] cursor-pointer items-center justify-center gap-[7px] rounded-[8px] border-none bg-[#2b7fff] px-[15px] text-[12px] font-bold text-white transition-colors hover:bg-[#1f6fee] disabled:cursor-not-allowed disabled:opacity-60";

const ActiveBadge = ({ text }: { text: string }) => (
  <span className="inline-flex h-[18px] items-center rounded-full bg-[#dcfce7] px-[9px] text-[11px] font-bold text-[#16a34a]">
    {text}
  </span>
);

// ─── Avatar ───
const Avatar = ({ size, photo }: { size: number; photo: string | null }) => (
  <span
    className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#eef3ff] text-[#2b7fff]"
    style={{ width: size, height: size }}
  >
    {photo ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={photo} alt="Profile" className="h-full w-full object-cover" />
    ) : (
      <FiUser size={Math.round(size * 0.42)} />
    )}
  </span>
);

// ─── Info field (profile view) ───
const Info = ({
  label,
  children,
  border = true,
}: {
  label: string;
  children: React.ReactNode;
  border?: boolean;
}) => (
  <div className={`py-[10px] ${border ? "border-b border-[#e5e5e5]" : ""}`}>
    <p className="m-0 text-[11px] leading-[14px] text-[#777]">{label}</p>
    <div className="mt-[2px] text-[14px] leading-[20px] text-[#1a1a1a]">{children}</div>
  </div>
);

// ─── Password input with Show/Hide ───
interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
}

const PasswordField = ({ id, label, value, onChange }: PasswordFieldProps) => {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} pr-[56px]`}
        />
        <button
          type="button"
          onClick={() => setShow((p) => !p)}
          className="absolute right-[12px] top-1/2 mt-[2px] -translate-y-1/2 cursor-pointer border-none bg-transparent p-0 text-[11px] font-bold text-[#2b7fff]"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
};

// ═══════════════════════════ Panels ═══════════════════════════

// ─── Profile (view + edit) ───
interface ProfilePanelProps {
  profile: ProfileData;
  setProfile: React.Dispatch<React.SetStateAction<ProfileData>>;
}

const ProfilePanel = ({ profile, setProfile }: ProfilePanelProps) => {
  const [editing, setEditing] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [draft, setDraft] = useState({ name: "", phone: "", email: "" });
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const startEdit = () => {
    setDraft({ name: profile.name, phone: profile.phone, email: profile.email });
    setEditing(true);
  };

  const pickPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // TODO: upload the file to your API
    setPhoto(URL.createObjectURL(file));
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    try {
      // TODO: call your API, then open the verification step (OTP) if email / phone changed
      setProfile((p) => ({ ...p, ...draft }));
      setEditing(false);
    } finally {
      setLoading(false);
    }
  };

  const photoInput = (
    <input ref={fileRef} type="file" accept="image/*" onChange={pickPhoto} className="hidden" />
  );

  // ── Edit mode ──
  if (editing) {
    return (
      <form onSubmit={handleSave} className={`${cardClass} px-[16px] pb-[16px] pt-[17px]`}>
        <h2 className={titleClass}>Edit profile</h2>

        <div className="mt-[10px] flex items-center gap-[10px]">
          <Avatar size={46} photo={photo} />
          <button type="button" onClick={() => fileRef.current?.click()} className={outlineBtn}>
            <FiCamera size={13} />
            Change Photo
          </button>
          {photoInput}
        </div>

        <div className="mt-[12px] grid grid-cols-1 gap-x-[10px] gap-y-[10px] md:grid-cols-2">
          <div>
            <label htmlFor="name" className={labelClass}>Full name</label>
            <input
              id="name"
              value={draft.name}
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="phone" className={labelClass}>Phone number</label>
            <input
              id="phone"
              type="tel"
              value={draft.phone}
              onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
              required
              className={inputClass}
            />
            <p className="m-0 mt-[5px] text-[10px] leading-[13px] text-[#777]">
              Changing your phone requires verification.
            </p>
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>Email address</label>
            <input
              id="email"
              type="email"
              value={draft.email}
              onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
              required
              className={inputClass}
            />
            <p className="m-0 mt-[5px] text-[10px] leading-[13px] text-[#777]">
              We will send a verification code to this email.
            </p>
          </div>

          <div>
            <label htmlFor="role" className={labelClass}>Role</label>
            <input id="role" value={profile.role} readOnly className={inputClass} />
          </div>
        </div>

        <p className="m-0 mt-[12px] flex items-center gap-[6px] text-[10px] text-[#2b7fff]">
          <FiInfo size={12} />
          Flow: Edit → Enter new information → Verification → Updated
        </p>

        <div className="mt-[10px] flex justify-end gap-[10px]">
          <button type="button" onClick={() => setEditing(false)} className={outlineBtn}>
            Cancel
          </button>
          <button type="submit" disabled={loading} className={primaryBtn}>
            {loading ? "Saving..." : "Save & Verify"}
          </button>
        </div>
      </form>
    );
  }

  // ── View mode ──
  return (
    <div className="flex flex-col gap-[16px]">
      <div className={`${cardClass} flex flex-wrap items-center justify-between gap-4 px-[20px] py-[19px]`}>
        <div className="flex items-center gap-[16px]">
          <Avatar size={66} photo={photo} />
          <div>
            <h2 className="m-0 text-[20px] font-bold leading-[24px] text-[#1a1a1a]">{profile.name}</h2>
            <p className="m-0 mt-[2px] text-[12px] leading-[16px] text-[#777]">{profile.role}</p>
            <div className="mt-[4px]">
              <ActiveBadge text={profile.status} />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-[16px]">
          <button type="button" onClick={() => fileRef.current?.click()} className={outlineBtn}>
            <FiCamera size={13} />
            Change Photo
          </button>
          {photoInput}
          <button type="button" onClick={startEdit} className={primaryBtn}>
            <FiEdit2 size={13} />
            Edit Profile
          </button>
        </div>
      </div>

      <div className={`${cardClass} px-[20px] pb-[10px] pt-[17px]`}>
        <h2 className={titleClass}>Profile information</h2>

        <div className="mt-[8px] grid grid-cols-1 gap-x-[20px] md:grid-cols-2">
          <Info label="Full name">{profile.name}</Info>
          <Info label="Email address">{profile.email}</Info>
          <Info label="Phone number">{profile.phone}</Info>
          <Info label="Admin role">{profile.role}</Info>
          <Info label="Account status" border={false}>
            <ActiveBadge text={profile.status} />
          </Info>
          <Info label="Last login" border={false}>{profile.lastLogin}</Info>
        </div>

        <div className="mt-[2px] border-t border-[#e5e5e5]">
          <Info label="Account created" border={false}>{profile.created}</Info>
        </div>
      </div>
    </div>
  );
};

// ─── Change password ───
const PasswordPanel = () => {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const allMet = passwordRules.every((r) => r.test(next));

  const reset = () => {
    setCurrent("");
    setNext("");
    setConfirm("");
    setError("");
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!current) return setError("Enter your current password.");
    if (!allMet) return setError("New password does not meet the requirements.");
    if (next !== confirm) return setError("Passwords do not match.");

    setError("");
    setLoading(true);
    try {
      // TODO: call your API to change the password
      reset();
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSave} className={`${cardClass} px-[16px] pb-[16px] pt-[17px]`}>
      <h2 className={titleClass}>Change password</h2>

      <div className="mt-[8px] flex flex-col gap-[10px]">
        <PasswordField id="current" label="Current password" value={current} onChange={setCurrent} />
        <PasswordField id="new" label="New password" value={next} onChange={setNext} />
        <PasswordField id="confirm" label="Confirm new password" value={confirm} onChange={setConfirm} />
      </div>

      <div className="mt-[11px] rounded-[10px] bg-[#f4f4f4] px-[11px] pb-[10px] pt-[10px]">
        <p className="m-0 text-[12px] font-bold leading-[16px] text-[#1a1a1a]">Password requirements</p>
        <ul className="m-0 mt-[4px] flex list-none flex-col gap-[5px] p-0">
          {passwordRules.map((r) => {
            const ok = r.test(next);
            return (
              <li key={r.label} className="flex items-center gap-[8px] text-[11px] leading-[14px] text-[#777]">
                {ok ? (
                  <FiCheck size={13} className="text-[#16a34a]" />
                ) : (
                  <span className="block h-[10px] w-[10px] rounded-full border border-[#c4c4c4]" />
                )}
                {r.label}
              </li>
            );
          })}
        </ul>
      </div>

      {error && <p className="m-0 mt-[10px] text-[12px] text-red-500">{error}</p>}

      <div className="mt-[11px] flex justify-end gap-[10px]">
        <button type="button" onClick={reset} className={outlineBtn}>
          Cancel
        </button>
        <button type="submit" disabled={loading} className={primaryBtn}>
          {loading ? "Saving..." : "Save Password"}
        </button>
      </div>
    </form>
  );
};

// ─── Support & Help ───
const supportItems = [
  { title: "Email Support", value: "support@valettrash.com", icon: FiMail },
  { title: "Contact Technical Team", value: "tech@valettrash.com", icon: FiUser },
];

const SupportPanel = () => (
  <div className={`${cardClass} px-[20px] pb-[20px] pt-[20px]`}>
    <h2 className="m-0 text-[17px] font-bold leading-[22px] text-[#1a1a1a]">Contact support</h2>

    <div className="mt-[11px] flex flex-col gap-[14px]">
      {supportItems.map((s) => {
        const Icon = s.icon;
        return (
          <a
            key={s.title}
            href={`mailto:${s.value}`}
            className="flex items-center gap-[11px] rounded-[10px] border border-[#dcdcdc] bg-white px-[10px] py-[10px] no-underline transition-colors hover:bg-[#fafafa]"
          >
            <span className="flex h-[35px] w-[35px] shrink-0 items-center justify-center rounded-full bg-[#eef3ff] text-[#2b7fff]">
              <Icon size={16} />
            </span>
            <span>
              <span className="block text-[13px] font-bold leading-[17px] text-[#1a1a1a]">{s.title}</span>
              <span className="block text-[12px] leading-[16px] text-[#777]">{s.value}</span>
            </span>
          </a>
        );
      })}
    </div>
  </div>
);

// ─── Legal & Information ───
const legalLinks = [
  { title: "Terms of Service", desc: "Rules for using the admin dashboard." },
  { title: "Data Processing", desc: "How tenant and driver data is handled." },
  { title: "App Version", desc: "Junk Removal Admin v1.0.0" },
];

const LegalPanel = () => (
  <div className={`${cardClass} px-[20px] pb-[20px] pt-[20px]`}>
    <h2 className="m-0 text-[17px] font-bold leading-[22px] text-[#1a1a1a]">Legal & Information</h2>

    <div className="mt-[11px] flex flex-col gap-[14px]">
      {legalLinks.map((l) => (
        <div key={l.title} className="rounded-[10px] border border-[#dcdcdc] bg-white px-[12px] py-[10px]">
          <p className="m-0 text-[13px] font-bold leading-[17px] text-[#1a1a1a]">{l.title}</p>
          <p className="m-0 text-[12px] leading-[16px] text-[#777]">{l.desc}</p>
        </div>
      ))}
    </div>
  </div>
);

// ─── Privacy Policy ───
const privacySections = [
  {
    title: "Information we collect",
    body: "We collect account details such as name, email and phone number, plus service data like pickup schedules, payments and issue reports.",
  },
  {
    title: "How we use it",
    body: "Your information is used to run pickups, notify drivers and tenants, process payments and improve the service.",
  },
  {
    title: "Data sharing",
    body: "We never sell personal data. Information is shared only with the people and providers needed to complete a service.",
  },
  {
    title: "Your rights",
    body: "You can update your details from the Profile page or contact support to request access or deletion of your data.",
  },
];

const PrivacyPanel = () => (
  <div className={`${cardClass} px-[20px] pb-[20px] pt-[20px]`}>
    <h2 className="m-0 text-[17px] font-bold leading-[22px] text-[#1a1a1a]">Privacy Policy</h2>
    <p className="m-0 mt-[2px] text-[11px] text-[#777]">Last updated: Jan 12, 2026</p>

    <div className="mt-[12px] flex flex-col gap-[16px]">
      {privacySections.map((s) => (
        <div key={s.title}>
          <p className="m-0 text-[13px] font-bold leading-[17px] text-[#1a1a1a]">{s.title}</p>
          <p className="m-0 mt-[2px] text-[12px] leading-[18px] text-[#666]">{s.body}</p>
        </div>
      ))}
    </div>
  </div>
);

// ═══════════════════════════ Page ═══════════════════════════
const Page = () => {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("profile");
  const [profile, setProfile] = useState<ProfileData>(initialProfile);
  const [showLogout, setShowLogout] = useState(false);

  // Esc closes the logout modal
  useEffect(() => {
    if (!showLogout) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShowLogout(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showLogout]);

  const handleLogout = () => {
    // disconnectSocket();
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("refreshToken");
    sessionStorage.removeItem("user");
    setShowLogout(false);
    router.push("/");
  };

  return (
    <div className="grid grid-cols-1 items-start gap-[20px] p-[22px] font-sans lg:grid-cols-[246px_minmax(0,1fr)]">
      {/* ── Left nav ── */}
      <aside className={`${cardClass} px-[10px] py-[10px]`}>
        <nav className="flex flex-col gap-[3px]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                aria-current={active ? "page" : undefined}
                className={`flex h-[35px] w-full cursor-pointer items-center gap-[11px] rounded-[8px] border-none px-[11px] text-left text-[12.5px] transition-colors ${
                  active
                    ? "bg-[#eef3ff] font-bold text-[#2b7fff]"
                    : "bg-transparent font-normal text-[#1a1a1a] hover:bg-[#f4f4f4]"
                }`}
              >
                <Icon size={15} className="shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-[6px] border-t border-[#e5e5e5] pt-[4px]">
          <button
            type="button"
            onClick={() => setShowLogout(true)}
            className="flex h-[35px] w-full cursor-pointer items-center gap-[11px] rounded-[8px] border-none bg-transparent px-[11px] text-left text-[12.5px] font-bold text-[#dc2626] transition-colors hover:bg-[#fef2f2]"
          >
            <FiLogOut size={15} className="shrink-0" />
            Logout
          </button>
        </div>
      </aside>

      {/* ── Right content ── */}
      <section className="min-w-0">
        {tab === "profile" && <ProfilePanel profile={profile} setProfile={setProfile} />}
        {tab === "password" && <PasswordPanel />}
        {tab === "support" && <SupportPanel />}
        {tab === "legal" && <LegalPanel />}
        {tab === "privacy" && <PrivacyPanel />}
      </section>

      {/* ── Logout modal ── */}
      {showLogout && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4"
          onClick={() => setShowLogout(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[340px] rounded-[20px] border border-[#e2e2e2] bg-white px-[24px] py-[24px] shadow-[0_20px_60px_rgba(0,0,0,0.15)]"
          >
            <h3 className="m-0 mb-[6px] text-[18px] font-bold text-[#1a1a1a]">Confirm Sign Out</h3>
            <p className="m-0 mb-[20px] text-[13px] text-[#777]">Are you sure you want to sign out?</p>
            <div className="flex justify-end gap-[10px]">
              <button type="button" onClick={() => setShowLogout(false)} className={outlineBtn}>
                Cancel
              </button>
              <button type="button" onClick={handleLogout} className={primaryBtn}>
                Yes, Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Page;