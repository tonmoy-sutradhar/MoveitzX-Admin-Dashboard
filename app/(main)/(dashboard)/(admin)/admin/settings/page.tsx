// app/(main)/(dashboard)/(admin)/admin/settings/page.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Jura } from "next/font/google";
import type { IconType } from "react-icons";
import {
  FiBookOpen,
  FiCamera,
  FiCheck,
  FiEdit2,
  FiFileText,
  FiHelpCircle,
  FiInfo,
  FiLock,
  FiLogOut,
  FiShield,
  FiUser,
} from "react-icons/fi";
import bannerImg from "../../../../../assets/image/Container.png";
import RichTextEditor, { ProseStyles } from "../../../../../Components/Settings/RichTextEditor";
import { useSettingsDoc, type SettingsDocKey } from "../../../../../lib/settingsContentStore";
// import { disconnectSocket } from "@/lib/socket";

const jura = Jura({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// ─── Types ───
type Tab = "profile" | "password" | "support" | "legal" | "privacy" | "terms";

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
  email: "admin@moveitzx.com",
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
  { key: "terms", label: "Terms & Conditions", icon: FiBookOpen },
];

const passwordRules: { label: string; test: (v: string) => boolean }[] = [
  { label: "Minimum 8 characters", test: (v) => v.length >= 8 },
  { label: "At least one uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { label: "At least one lowercase letter", test: (v) => /[a-z]/.test(v) },
  { label: "At least one number", test: (v) => /\d/.test(v) },
  { label: "At least one special character", test: (v) => /[^A-Za-z0-9]/.test(v) },
];

// ─── Styles (MoveitzX dark + bronze) ───
const cardClass = "rounded-[14px] border border-[#2c2c2c] bg-[#1b1b1b]";
const titleClass = "m-0 text-[16px] font-semibold leading-[20px] text-[#d9d9d9]";
const labelClass = "block text-[11px] font-medium leading-[14px] text-[#8a8a8a]";
const inputClass =
  "mt-[5px] block h-[36px] w-full rounded-[8px] border border-[#2a2a2a] bg-[#121212] px-[11px] text-[13px] text-white outline-none transition placeholder:text-[#5a5a5a] focus:border-[#d6a06f]/60 read-only:cursor-not-allowed read-only:bg-[#161616] read-only:text-[#8a8a8a]";
const outlineBtn =
  "flex h-[30px] cursor-pointer items-center justify-center gap-[7px] rounded-[8px] border border-[#2a2a2e] bg-[#1f1f23] px-[15px] text-[12px] font-medium text-[#b8b8b8] transition-colors hover:text-white";
const primaryBtn =
  "flex h-[30px] cursor-pointer items-center justify-center gap-[7px] rounded-[8px] border-none bg-gradient-to-br from-[#f2cba3] via-[#cf9d73] to-[#a2704a] px-[15px] text-[12px] font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60";

const ActiveBadge = ({ text }: { text: string }) => (
  <span className="inline-flex h-[18px] items-center rounded-full border border-[#d6a06f]/40 bg-[#2a2218] px-[9px] text-[11px] font-medium text-[#d6a06f]">
    {text}
  </span>
);

// ─── Avatar ───
const Avatar = ({ size, photo }: { size: number; photo: string | null }) => (
  <span
    className="flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#d6a06f]/60 bg-[#2a2218] text-[#d6a06f]"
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
  <div className={`py-[10px] ${border ? "border-b border-[#2a2a2a]" : ""}`}>
    <p className="m-0 text-[11px] leading-[14px] text-[#6a6a6a]">{label}</p>
    <div className="mt-[2px] text-[14px] leading-[20px] text-white">{children}</div>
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
          className="absolute right-[12px] top-1/2 mt-[2px] -translate-y-1/2 cursor-pointer border-none bg-transparent p-0 text-[11px] font-medium text-[#d6a06f]"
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
            <p className="m-0 mt-[5px] text-[10px] leading-[13px] text-[#6a6a6a]">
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
            <p className="m-0 mt-[5px] text-[10px] leading-[13px] text-[#6a6a6a]">
              We will send a verification code to this email.
            </p>
          </div>

          <div>
            <label htmlFor="role" className={labelClass}>Role</label>
            <input id="role" value={profile.role} readOnly className={inputClass} />
          </div>
        </div>

        <p className="m-0 mt-[12px] flex items-center gap-[6px] text-[10px] text-[#d6a06f]">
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
            <h2 className="m-0 text-[20px] font-semibold leading-[24px] text-white">{profile.name}</h2>
            <p className="m-0 mt-[2px] text-[12px] leading-[16px] text-[#8a8a8a]">{profile.role}</p>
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

        <div className="mt-[2px] border-t border-[#2a2a2a]">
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

      <div className="mt-[11px] rounded-[10px] border border-[#2a2a2a] bg-[#121212] px-[11px] pb-[10px] pt-[10px]">
        <p className="m-0 text-[12px] font-medium leading-[16px] text-[#d9d9d9]">Password requirements</p>
        <ul className="m-0 mt-[4px] flex list-none flex-col gap-[5px] p-0">
          {passwordRules.map((r) => {
            const ok = r.test(next);
            return (
              <li key={r.label} className="flex items-center gap-[8px] text-[11px] leading-[14px] text-[#8a8a8a]">
                {ok ? (
                  <FiCheck size={13} className="text-[#d6a06f]" />
                ) : (
                  <span className="block h-[10px] w-[10px] rounded-full border border-[#3a3a3a]" />
                )}
                {r.label}
              </li>
            );
          })}
        </ul>
      </div>

      {error && <p className="m-0 mt-[10px] text-[12px] text-[#e5675d]">{error}</p>}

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

// ─── Editable content panels (Support / Legal / Privacy / Terms) ───
interface ContentPanelProps {
  docKey: SettingsDocKey;
  title: string;
}

const ContentPanel = ({ docKey, title }: ContentPanelProps) => {
  const { doc, ready, save } = useSettingsDoc(docKey);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const startEdit = () => {
    setDraft(doc.content);
    setEditing(true);
    setToast("");
  };

  const cancelEdit = () => {
    setDraft(doc.content);
    setEditing(false);
    setToast("");
  };

  const handleUpdate = async () => {
    setLoading(true);
    try {
      // TODO: replace with your API mutation when the backend is ready
      await new Promise((r) => setTimeout(r, 350));
      save(draft);
      setEditing(false);
      setToast("Updated successfully");
      toastTimer.current = window.setTimeout(() => setToast(""), 2500);
    } finally {
      setLoading(false);
    }
  };

  if (!ready) {
    return (
      <div className={`${cardClass} flex h-[160px] items-center justify-center px-[20px]`}>
        <p className="m-0 text-[12px] text-[#6a6a6a]">Loading…</p>
      </div>
    );
  }

  // ── Edit mode ──
  if (editing) {
    return (
      <div className={`${cardClass} px-[20px] pb-[20px] pt-[20px]`}>
        <div className="mb-[14px] flex items-center justify-between gap-3">
          <h2 className="m-0 text-[17px] font-semibold leading-[22px] text-[#d9d9d9]">Edit {title}</h2>
          <button type="button" onClick={cancelEdit} className={outlineBtn}>
            Cancel
          </button>
        </div>

        <RichTextEditor value={draft} onChange={setDraft} height={300} />

        <div className="mt-[14px] flex justify-end">
          <button type="button" onClick={handleUpdate} disabled={loading} className={primaryBtn}>
            {loading ? "Updating..." : "Update"}
          </button>
        </div>
      </div>
    );
  }

  // ── View mode ──
  return (
    <div className={`${cardClass} px-[20px] pb-[20px] pt-[20px]`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="m-0 text-[17px] font-semibold leading-[22px] text-[#d9d9d9]">{title}</h2>
          <p className="m-0 mt-[2px] text-[11px] text-[#6a6a6a]">Last updated: {doc.updatedAt}</p>
        </div>
        <button type="button" onClick={startEdit} className={primaryBtn}>
          <FiEdit2 size={13} />
          Edit
        </button>
      </div>

      {toast && <p className="m-0 mt-[10px] text-[12px] font-medium text-[#d6a06f]">{toast}</p>}

      <div className="settings-prose mt-[14px]" dangerouslySetInnerHTML={{ __html: doc.content }} />
    </div>
  );
};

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
    <div className={`${jura.className} min-h-screen bg-[#101010] p-[22px]`}>
      <ProseStyles />

      {/* ── Premium brand banner ── */}
      <div className="relative mb-[20px] overflow-hidden rounded-[16px] border border-[#d6a06f]/35 shadow-[0_12px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(214,160,111,0.15)]">
        <div className="relative aspect-[21/5] w-full min-h-[120px] max-h-[200px]">
          <Image
            src={bannerImg}
            alt="MoveitzX"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/35 via-transparent to-black/20" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/40 to-transparent" />
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-[20px] lg:grid-cols-[246px_minmax(0,1fr)]">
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
                      ? "bg-[#d6a06f] font-medium text-white"
                      : "bg-transparent font-normal text-[#b8b8b8] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={15} className="shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-[6px] border-t border-[#2a2a2a] pt-[4px]">
            <button
              type="button"
              onClick={() => setShowLogout(true)}
              className="flex h-[35px] w-full cursor-pointer items-center gap-[11px] rounded-[8px] border-none bg-transparent px-[11px] text-left text-[12.5px] font-medium text-[#e5675d] transition-colors hover:bg-[#2a1818]"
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
          {tab === "support" && <ContentPanel docKey="support" title="Support & Help" />}
          {tab === "legal" && <ContentPanel docKey="legal" title="Legal & Information" />}
          {tab === "privacy" && <ContentPanel docKey="privacy" title="Privacy Policy" />}
          {tab === "terms" && <ContentPanel docKey="terms" title="Terms & Conditions" />}
        </section>
      </div>

      {/* ── Logout modal ── */}
      {showLogout && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4"
          onClick={() => setShowLogout(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[340px] rounded-[24px] border border-[#d6a06f]/40 bg-[#09090a] px-[24px] py-[24px] shadow-[0_20px_60px_rgba(0,0,0,0.5)]"
          >
            <h3 className="m-0 mb-[6px] text-[18px] font-medium text-white">Confirm Sign Out</h3>
            <p className="m-0 mb-[20px] text-[13px] text-[#8a8a8a]">Are you sure you want to sign out?</p>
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


// // my code MoveitZX 
// // app/(main)/(dashboard)/(admin)/admin/settings/page.tsx
// "use client";

// import React, { useEffect, useRef, useState } from "react";
// import Image from "next/image";
// import { useRouter } from "next/navigation";
// import { Jura } from "next/font/google";
// import type { IconType } from "react-icons";
// import {
//   FiCamera,
//   FiCheck,
//   FiEdit2,
//   FiFileText,
//   FiHelpCircle,
//   FiInfo,
//   FiLock,
//   FiLogOut,
//   FiMail,
//   FiShield,
//   FiUser,
// } from "react-icons/fi";
// import bannerImg from "../../../../../assets/image/Container.png";
// // import { disconnectSocket } from "@/lib/socket";

// const jura = Jura({
//   subsets: ["latin"],
//   weight: ["400", "500", "600", "700"],
// });

// // ─── Types ───
// type Tab = "profile" | "password" | "support" | "legal" | "privacy";

// interface ProfileData {
//   name: string;
//   email: string;
//   phone: string;
//   role: string;
//   status: string;
//   lastLogin: string;
//   created: string;
// }

// // ─── Static data (replace with API data) ───
// const initialProfile: ProfileData = {
//   name: "Admin User",
//   email: "admin@moveitzx.com",
//   phone: "(512) 555-0100",
//   role: "System Administrator",
//   status: "Active",
//   lastLogin: "Today, 9:42 AM",
//   created: "Jan 12, 2026",
// };

// const navItems: { key: Tab; label: string; icon: IconType }[] = [
//   { key: "profile", label: "Profile", icon: FiUser },
//   { key: "password", label: "Change Password", icon: FiLock },
//   { key: "support", label: "Support & Help", icon: FiHelpCircle },
//   { key: "legal", label: "Legal & Information", icon: FiFileText },
//   { key: "privacy", label: "Privacy Policy", icon: FiShield },
// ];

// const passwordRules: { label: string; test: (v: string) => boolean }[] = [
//   { label: "Minimum 8 characters", test: (v) => v.length >= 8 },
//   { label: "At least one uppercase letter", test: (v) => /[A-Z]/.test(v) },
//   { label: "At least one lowercase letter", test: (v) => /[a-z]/.test(v) },
//   { label: "At least one number", test: (v) => /\d/.test(v) },
//   { label: "At least one special character", test: (v) => /[^A-Za-z0-9]/.test(v) },
// ];

// // ─── Styles (MoveitzX dark + bronze) ───
// const cardClass = "rounded-[14px] border border-[#2c2c2c] bg-[#1b1b1b]";
// const titleClass = "m-0 text-[16px] font-semibold leading-[20px] text-[#d9d9d9]";
// const labelClass = "block text-[11px] font-medium leading-[14px] text-[#8a8a8a]";
// const inputClass =
//   "mt-[5px] block h-[36px] w-full rounded-[8px] border border-[#2a2a2a] bg-[#121212] px-[11px] text-[13px] text-white outline-none transition placeholder:text-[#5a5a5a] focus:border-[#d6a06f]/60 read-only:cursor-not-allowed read-only:bg-[#161616] read-only:text-[#8a8a8a]";
// const outlineBtn =
//   "flex h-[30px] cursor-pointer items-center justify-center gap-[7px] rounded-[8px] border border-[#2a2a2e] bg-[#1f1f23] px-[15px] text-[12px] font-medium text-[#b8b8b8] transition-colors hover:text-white";
// const primaryBtn =
//   "flex h-[30px] cursor-pointer items-center justify-center gap-[7px] rounded-[8px] border-none bg-gradient-to-br from-[#f2cba3] via-[#cf9d73] to-[#a2704a] px-[15px] text-[12px] font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60";

// const ActiveBadge = ({ text }: { text: string }) => (
//   <span className="inline-flex h-[18px] items-center rounded-full border border-[#d6a06f]/40 bg-[#2a2218] px-[9px] text-[11px] font-medium text-[#d6a06f]">
//     {text}
//   </span>
// );

// // ─── Avatar ───
// const Avatar = ({ size, photo }: { size: number; photo: string | null }) => (
//   <span
//     className="flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#d6a06f]/60 bg-[#2a2218] text-[#d6a06f]"
//     style={{ width: size, height: size }}
//   >
//     {photo ? (
//       // eslint-disable-next-line @next/next/no-img-element
//       <img src={photo} alt="Profile" className="h-full w-full object-cover" />
//     ) : (
//       <FiUser size={Math.round(size * 0.42)} />
//     )}
//   </span>
// );

// // ─── Info field (profile view) ───
// const Info = ({
//   label,
//   children,
//   border = true,
// }: {
//   label: string;
//   children: React.ReactNode;
//   border?: boolean;
// }) => (
//   <div className={`py-[10px] ${border ? "border-b border-[#2a2a2a]" : ""}`}>
//     <p className="m-0 text-[11px] leading-[14px] text-[#6a6a6a]">{label}</p>
//     <div className="mt-[2px] text-[14px] leading-[20px] text-white">{children}</div>
//   </div>
// );

// // ─── Password input with Show/Hide ───
// interface PasswordFieldProps {
//   id: string;
//   label: string;
//   value: string;
//   onChange: (v: string) => void;
// }

// const PasswordField = ({ id, label, value, onChange }: PasswordFieldProps) => {
//   const [show, setShow] = useState(false);
//   return (
//     <div>
//       <label htmlFor={id} className={labelClass}>
//         {label}
//       </label>
//       <div className="relative">
//         <input
//           id={id}
//           type={show ? "text" : "password"}
//           value={value}
//           onChange={(e) => onChange(e.target.value)}
//           className={`${inputClass} pr-[56px]`}
//         />
//         <button
//           type="button"
//           onClick={() => setShow((p) => !p)}
//           className="absolute right-[12px] top-1/2 mt-[2px] -translate-y-1/2 cursor-pointer border-none bg-transparent p-0 text-[11px] font-medium text-[#d6a06f]"
//         >
//           {show ? "Hide" : "Show"}
//         </button>
//       </div>
//     </div>
//   );
// };

// // ═══════════════════════════ Panels ═══════════════════════════

// // ─── Profile (view + edit) ───
// interface ProfilePanelProps {
//   profile: ProfileData;
//   setProfile: React.Dispatch<React.SetStateAction<ProfileData>>;
// }

// const ProfilePanel = ({ profile, setProfile }: ProfilePanelProps) => {
//   const [editing, setEditing] = useState(false);
//   const [photo, setPhoto] = useState<string | null>(null);
//   const [draft, setDraft] = useState({ name: "", phone: "", email: "" });
//   const [loading, setLoading] = useState(false);
//   const fileRef = useRef<HTMLInputElement>(null);

//   const startEdit = () => {
//     setDraft({ name: profile.name, phone: profile.phone, email: profile.email });
//     setEditing(true);
//   };

//   const pickPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (!file) return;
//     // TODO: upload the file to your API
//     setPhoto(URL.createObjectURL(file));
//   };

//   const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     setLoading(true);
//     try {
//       // TODO: call your API, then open the verification step (OTP) if email / phone changed
//       setProfile((p) => ({ ...p, ...draft }));
//       setEditing(false);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const photoInput = (
//     <input ref={fileRef} type="file" accept="image/*" onChange={pickPhoto} className="hidden" />
//   );

//   // ── Edit mode ──
//   if (editing) {
//     return (
//       <form onSubmit={handleSave} className={`${cardClass} px-[16px] pb-[16px] pt-[17px]`}>
//         <h2 className={titleClass}>Edit profile</h2>

//         <div className="mt-[10px] flex items-center gap-[10px]">
//           <Avatar size={46} photo={photo} />
//           <button type="button" onClick={() => fileRef.current?.click()} className={outlineBtn}>
//             <FiCamera size={13} />
//             Change Photo
//           </button>
//           {photoInput}
//         </div>

//         <div className="mt-[12px] grid grid-cols-1 gap-x-[10px] gap-y-[10px] md:grid-cols-2">
//           <div>
//             <label htmlFor="name" className={labelClass}>Full name</label>
//             <input
//               id="name"
//               value={draft.name}
//               onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
//               required
//               className={inputClass}
//             />
//           </div>

//           <div>
//             <label htmlFor="phone" className={labelClass}>Phone number</label>
//             <input
//               id="phone"
//               type="tel"
//               value={draft.phone}
//               onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
//               required
//               className={inputClass}
//             />
//             <p className="m-0 mt-[5px] text-[10px] leading-[13px] text-[#6a6a6a]">
//               Changing your phone requires verification.
//             </p>
//           </div>

//           <div>
//             <label htmlFor="email" className={labelClass}>Email address</label>
//             <input
//               id="email"
//               type="email"
//               value={draft.email}
//               onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
//               required
//               className={inputClass}
//             />
//             <p className="m-0 mt-[5px] text-[10px] leading-[13px] text-[#6a6a6a]">
//               We will send a verification code to this email.
//             </p>
//           </div>

//           <div>
//             <label htmlFor="role" className={labelClass}>Role</label>
//             <input id="role" value={profile.role} readOnly className={inputClass} />
//           </div>
//         </div>

//         <p className="m-0 mt-[12px] flex items-center gap-[6px] text-[10px] text-[#d6a06f]">
//           <FiInfo size={12} />
//           Flow: Edit → Enter new information → Verification → Updated
//         </p>

//         <div className="mt-[10px] flex justify-end gap-[10px]">
//           <button type="button" onClick={() => setEditing(false)} className={outlineBtn}>
//             Cancel
//           </button>
//           <button type="submit" disabled={loading} className={primaryBtn}>
//             {loading ? "Saving..." : "Save & Verify"}
//           </button>
//         </div>
//       </form>
//     );
//   }

//   // ── View mode ──
//   return (
//     <div className="flex flex-col gap-[16px]">
//       <div className={`${cardClass} flex flex-wrap items-center justify-between gap-4 px-[20px] py-[19px]`}>
//         <div className="flex items-center gap-[16px]">
//           <Avatar size={66} photo={photo} />
//           <div>
//             <h2 className="m-0 text-[20px] font-semibold leading-[24px] text-white">{profile.name}</h2>
//             <p className="m-0 mt-[2px] text-[12px] leading-[16px] text-[#8a8a8a]">{profile.role}</p>
//             <div className="mt-[4px]">
//               <ActiveBadge text={profile.status} />
//             </div>
//           </div>
//         </div>

//         <div className="flex items-center gap-[16px]">
//           <button type="button" onClick={() => fileRef.current?.click()} className={outlineBtn}>
//             <FiCamera size={13} />
//             Change Photo
//           </button>
//           {photoInput}
//           <button type="button" onClick={startEdit} className={primaryBtn}>
//             <FiEdit2 size={13} />
//             Edit Profile
//           </button>
//         </div>
//       </div>

//       <div className={`${cardClass} px-[20px] pb-[10px] pt-[17px]`}>
//         <h2 className={titleClass}>Profile information</h2>

//         <div className="mt-[8px] grid grid-cols-1 gap-x-[20px] md:grid-cols-2">
//           <Info label="Full name">{profile.name}</Info>
//           <Info label="Email address">{profile.email}</Info>
//           <Info label="Phone number">{profile.phone}</Info>
//           <Info label="Admin role">{profile.role}</Info>
//           <Info label="Account status" border={false}>
//             <ActiveBadge text={profile.status} />
//           </Info>
//           <Info label="Last login" border={false}>{profile.lastLogin}</Info>
//         </div>

//         <div className="mt-[2px] border-t border-[#2a2a2a]">
//           <Info label="Account created" border={false}>{profile.created}</Info>
//         </div>
//       </div>
//     </div>
//   );
// };

// // ─── Change password ───
// const PasswordPanel = () => {
//   const [current, setCurrent] = useState("");
//   const [next, setNext] = useState("");
//   const [confirm, setConfirm] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const allMet = passwordRules.every((r) => r.test(next));

//   const reset = () => {
//     setCurrent("");
//     setNext("");
//     setConfirm("");
//     setError("");
//   };

//   const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     if (!current) return setError("Enter your current password.");
//     if (!allMet) return setError("New password does not meet the requirements.");
//     if (next !== confirm) return setError("Passwords do not match.");

//     setError("");
//     setLoading(true);
//     try {
//       // TODO: call your API to change the password
//       reset();
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <form onSubmit={handleSave} className={`${cardClass} px-[16px] pb-[16px] pt-[17px]`}>
//       <h2 className={titleClass}>Change password</h2>

//       <div className="mt-[8px] flex flex-col gap-[10px]">
//         <PasswordField id="current" label="Current password" value={current} onChange={setCurrent} />
//         <PasswordField id="new" label="New password" value={next} onChange={setNext} />
//         <PasswordField id="confirm" label="Confirm new password" value={confirm} onChange={setConfirm} />
//       </div>

//       <div className="mt-[11px] rounded-[10px] border border-[#2a2a2a] bg-[#121212] px-[11px] pb-[10px] pt-[10px]">
//         <p className="m-0 text-[12px] font-medium leading-[16px] text-[#d9d9d9]">Password requirements</p>
//         <ul className="m-0 mt-[4px] flex list-none flex-col gap-[5px] p-0">
//           {passwordRules.map((r) => {
//             const ok = r.test(next);
//             return (
//               <li key={r.label} className="flex items-center gap-[8px] text-[11px] leading-[14px] text-[#8a8a8a]">
//                 {ok ? (
//                   <FiCheck size={13} className="text-[#d6a06f]" />
//                 ) : (
//                   <span className="block h-[10px] w-[10px] rounded-full border border-[#3a3a3a]" />
//                 )}
//                 {r.label}
//               </li>
//             );
//           })}
//         </ul>
//       </div>

//       {error && <p className="m-0 mt-[10px] text-[12px] text-[#e5675d]">{error}</p>}

//       <div className="mt-[11px] flex justify-end gap-[10px]">
//         <button type="button" onClick={reset} className={outlineBtn}>
//           Cancel
//         </button>
//         <button type="submit" disabled={loading} className={primaryBtn}>
//           {loading ? "Saving..." : "Save Password"}
//         </button>
//       </div>
//     </form>
//   );
// };

// // ─── Support & Help ───
// const supportItems = [
//   { title: "Email Support", value: "support@moveitzx.com", icon: FiMail },
//   { title: "Contact Technical Team", value: "tech@moveitzx.com", icon: FiUser },
// ];

// const SupportPanel = () => (
//   <div className={`${cardClass} px-[20px] pb-[20px] pt-[20px]`}>
//     <h2 className="m-0 text-[17px] font-semibold leading-[22px] text-[#d9d9d9]">Contact support</h2>

//     <div className="mt-[11px] flex flex-col gap-[14px]">
//       {supportItems.map((s) => {
//         const Icon = s.icon;
//         return (
//           <a
//             key={s.title}
//             href={`mailto:${s.value}`}
//             className="flex items-center gap-[11px] rounded-[10px] border border-[#2c2c2c] bg-[#121212] px-[10px] py-[10px] no-underline transition-colors hover:border-[#d6a06f]/40 hover:bg-[#161616]"
//           >
//             <span className="flex h-[35px] w-[35px] shrink-0 items-center justify-center rounded-full border border-[#d6a06f]/40 bg-[#2a2218] text-[#d6a06f]">
//               <Icon size={16} />
//             </span>
//             <span>
//               <span className="block text-[13px] font-medium leading-[17px] text-white">{s.title}</span>
//               <span className="block text-[12px] leading-[16px] text-[#8a8a8a]">{s.value}</span>
//             </span>
//           </a>
//         );
//       })}
//     </div>
//   </div>
// );

// // ─── Legal & Information ───
// const legalLinks = [
//   { title: "Terms of Service", desc: "Rules for using the MoveitzX admin dashboard." },
//   { title: "Data Processing", desc: "How user and content data is handled." },
//   { title: "App Version", desc: "MoveitzX Admin v1.0.0" },
// ];

// const LegalPanel = () => (
//   <div className={`${cardClass} px-[20px] pb-[20px] pt-[20px]`}>
//     <h2 className="m-0 text-[17px] font-semibold leading-[22px] text-[#d9d9d9]">Legal & Information</h2>

//     <div className="mt-[11px] flex flex-col gap-[14px]">
//       {legalLinks.map((l) => (
//         <div key={l.title} className="rounded-[10px] border border-[#2c2c2c] bg-[#121212] px-[12px] py-[10px]">
//           <p className="m-0 text-[13px] font-medium leading-[17px] text-white">{l.title}</p>
//           <p className="m-0 text-[12px] leading-[16px] text-[#8a8a8a]">{l.desc}</p>
//         </div>
//       ))}
//     </div>
//   </div>
// );

// // ─── Privacy Policy ───
// const privacySections = [
//   {
//     title: "Information we collect",
//     body: "We collect account details such as name, email and phone number, plus usage data like API requests, wallet activity and system logs.",
//   },
//   {
//     title: "How we use it",
//     body: "Your information is used to operate the admin dashboard, manage users, process billing and improve the MoveitzX platform.",
//   },
//   {
//     title: "Data sharing",
//     body: "We never sell personal data. Information is shared only with the people and providers needed to run the service.",
//   },
//   {
//     title: "Your rights",
//     body: "You can update your details from the Profile page or contact support to request access or deletion of your data.",
//   },
// ];

// const PrivacyPanel = () => (
//   <div className={`${cardClass} px-[20px] pb-[20px] pt-[20px]`}>
//     <h2 className="m-0 text-[17px] font-semibold leading-[22px] text-[#d9d9d9]">Privacy Policy</h2>
//     <p className="m-0 mt-[2px] text-[11px] text-[#6a6a6a]">Last updated: Jan 12, 2026</p>

//     <div className="mt-[12px] flex flex-col gap-[16px]">
//       {privacySections.map((s) => (
//         <div key={s.title}>
//           <p className="m-0 text-[13px] font-medium leading-[17px] text-white">{s.title}</p>
//           <p className="m-0 mt-[2px] text-[12px] leading-[18px] text-[#8a8a8a]">{s.body}</p>
//         </div>
//       ))}
//     </div>
//   </div>
// );

// // ═══════════════════════════ Page ═══════════════════════════
// const Page = () => {
//   const router = useRouter();
//   const [tab, setTab] = useState<Tab>("profile");
//   const [profile, setProfile] = useState<ProfileData>(initialProfile);
//   const [showLogout, setShowLogout] = useState(false);

//   // Esc closes the logout modal
//   useEffect(() => {
//     if (!showLogout) return;
//     const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShowLogout(false);
//     window.addEventListener("keydown", onKey);
//     return () => window.removeEventListener("keydown", onKey);
//   }, [showLogout]);

//   const handleLogout = () => {
//     // disconnectSocket();
//     localStorage.removeItem("token");
//     localStorage.removeItem("refreshToken");
//     localStorage.removeItem("user");
//     sessionStorage.removeItem("token");
//     sessionStorage.removeItem("refreshToken");
//     sessionStorage.removeItem("user");
//     setShowLogout(false);
//     router.push("/");
//   };

//   return (
//     <div className={`${jura.className} min-h-screen bg-[#101010] p-[22px]`}>
//       {/* ── Premium brand banner ── */}
//       <div className="relative mb-[20px] overflow-hidden rounded-[16px] border border-[#d6a06f]/35 shadow-[0_12px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(214,160,111,0.15)]">
//         <div className="relative aspect-[21/5] w-full min-h-[120px] max-h-[200px]">
//           <Image
//             src={bannerImg}
//             alt="MoveitzX"
//             fill
//             priority
//             sizes="100vw"
//             className="object-cover object-center"
//           />
//           <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/35 via-transparent to-black/20" />
//           <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/40 to-transparent" />
//         </div>
//       </div>

//       <div className="grid grid-cols-1 items-start gap-[20px] lg:grid-cols-[246px_minmax(0,1fr)]">
//         {/* ── Left nav ── */}
//         <aside className={`${cardClass} px-[10px] py-[10px]`}>
//           <nav className="flex flex-col gap-[3px]">
//             {navItems.map((item) => {
//               const Icon = item.icon;
//               const active = tab === item.key;
//               return (
//                 <button
//                   key={item.key}
//                   type="button"
//                   onClick={() => setTab(item.key)}
//                   aria-current={active ? "page" : undefined}
//                   className={`flex h-[35px] w-full cursor-pointer items-center gap-[11px] rounded-[8px] border-none px-[11px] text-left text-[12.5px] transition-colors ${
//                     active
//                       ? "bg-[#d6a06f] font-medium text-white"
//                       : "bg-transparent font-normal text-[#b8b8b8] hover:bg-white/5 hover:text-white"
//                   }`}
//                 >
//                   <Icon size={15} className="shrink-0" />
//                   {item.label}
//                 </button>
//               );
//             })}
//           </nav>

//           <div className="mt-[6px] border-t border-[#2a2a2a] pt-[4px]">
//             <button
//               type="button"
//               onClick={() => setShowLogout(true)}
//               className="flex h-[35px] w-full cursor-pointer items-center gap-[11px] rounded-[8px] border-none bg-transparent px-[11px] text-left text-[12.5px] font-medium text-[#e5675d] transition-colors hover:bg-[#2a1818]"
//             >
//               <FiLogOut size={15} className="shrink-0" />
//               Logout
//             </button>
//           </div>
//         </aside>

//         {/* ── Right content ── */}
//         <section className="min-w-0">
//           {tab === "profile" && <ProfilePanel profile={profile} setProfile={setProfile} />}
//           {tab === "password" && <PasswordPanel />}
//           {tab === "support" && <SupportPanel />}
//           {tab === "legal" && <LegalPanel />}
//           {tab === "privacy" && <PrivacyPanel />}
//         </section>
//       </div>

//       {/* ── Logout modal ── */}
//       {showLogout && (
//         <div
//           className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4"
//           onClick={() => setShowLogout(false)}
//         >
//           <div
//             onClick={(e) => e.stopPropagation()}
//             className="w-full max-w-[340px] rounded-[24px] border border-[#d6a06f]/40 bg-[#09090a] px-[24px] py-[24px] shadow-[0_20px_60px_rgba(0,0,0,0.5)]"
//           >
//             <h3 className="m-0 mb-[6px] text-[18px] font-medium text-white">Confirm Sign Out</h3>
//             <p className="m-0 mb-[20px] text-[13px] text-[#8a8a8a]">Are you sure you want to sign out?</p>
//             <div className="flex justify-end gap-[10px]">
//               <button type="button" onClick={() => setShowLogout(false)} className={outlineBtn}>
//                 Cancel
//               </button>
//               <button type="button" onClick={handleLogout} className={primaryBtn}>
//                 Yes, Sign Out
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Page;
