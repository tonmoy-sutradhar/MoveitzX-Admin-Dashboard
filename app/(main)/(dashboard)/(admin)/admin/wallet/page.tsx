// app/(main)/(dashboard)/(admin)/admin/wallet/page.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import { Orbitron, Jura, Poppins } from "next/font/google";
import { FiEdit2, FiX } from "react-icons/fi";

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

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
});

// ─── Data (replace with API data) ───
const earnings = {
  total: 780,
  lastMonth: 78,
};

const prices = {
  monthly: 9.99,
  yearly: 59.99,
};

// ─── Helpers ───
const money = (n: number) =>
  `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

const yearlySavingPercent = Math.round((1 - prices.yearly / (prices.monthly * 12)) * 100);
const yearlyPerMonth = (prices.yearly / 12).toFixed(2);

// ─── Icons (white, drawn to match the design) ───
const MoneyBagIcon = () => (
  <svg width="35" height="44" viewBox="0 0 35 44" fill="none" aria-hidden="true">
    <path d="M10.5 2.5c1.6 1.2 3.8 1.8 7 1.8s5.4-.6 7-1.8l-2.6 6.2h-8.8L10.5 2.5z" fill="#fff" />
    <path
      d="M13.2 10.6h8.6c7 3.7 13.2 9.8 13.2 19.6 0 7.2-5 12.8-11.2 12.8H11.2C5 43 0 37.400 0 30.200c0-9.800 6.200-15.900 13.200-19.600z"
      fill="#fff"
    />
    <text
      x="17.5"
      y="36"
      textAnchor="middle"
      fontSize="21"
      fontWeight="700"
      fill="#141414"
      style={{ fontFamily: "var(--font-poppins)" }}
    >
      $
    </text>
  </svg>
);

const HandCheckIcon = () => (
  <svg width="38" height="36" viewBox="0 0 38 36" fill="none" aria-hidden="true">
    <circle cx="24" cy="10" r="9.5" fill="#fff" />
    <path d="M19.500 10.200l3.300 3.300 6-6.600" stroke="#141414" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" />
    <path
      d="M1.500 24.500h6.800l5.200-2.300c1.600-.7 3.200.6 2.600 2.200-.3.800-1.100 1.300-1.900 1.300h-4.500"
      stroke="#fff"
      strokeWidth="2.600"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8.300 27.400l9.800 4.400c1.500.7 3.300.7 4.800 0l11.500-5.300c1-.5 1.300-1.800.5-2.700-.8-.9-2.100-1-3.100-.2l-7.300 3.200"
      stroke="#fff"
      strokeWidth="2.600"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// ─── Shared styles ───
const earningCard =
  "flex h-[85px] items-center justify-center rounded-[8px] border-[1.5px] border-[#c9a85a] bg-[linear-gradient(90deg,#262626_0%,#2c2a25_45%,#6a5429_100%)] shadow-[inset_0_0_16px_rgba(0,0,0,0.55)]";

const planCard =
  "relative h-[91px] rounded-[12px] border-[1.5px] border-white/35 bg-[#08151f] pl-[21px] pt-[15px] shadow-[inset_0_0_18px_rgba(165,185,205,0.45)]";

// ─── Edit free-trial modal ───
interface TrialModalProps {
  days: number;
  onClose: () => void;
  onSave: (days: number) => void;
}

const TrialModal = ({ days, onClose, onSave }: TrialModalProps) => {
  const [value, setValue] = useState(String(days));
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    inputRef.current?.focus();
    inputRef.current?.select();
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1 || n > 365) {
      setError("Enter a whole number between 1 and 365.");
      return;
    }
    onSave(n);
  };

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

      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="trial-modal-title"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        noValidate
        className="modal-in w-full max-w-[380px] rounded-[18px] border border-[#d6a06f]/40 bg-[#131313] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.6)]"
      >
        <div className="flex items-center justify-between">
          <h2
            id="trial-modal-title"
            className="m-0 font-[family-name:var(--font-orbitron)] text-[16px] font-semibold leading-5 text-white"
          >
            Edit Free Trial
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#2a2a2e] bg-[#1f1f23] p-0 text-[#9a9a9a] transition-colors hover:text-white"
          >
            <FiX size={15} />
          </button>
        </div>

        <label
          htmlFor="trial-days"
          className="mb-[6px] mt-5 block text-[10px] font-semibold uppercase leading-3 tracking-[0.6px] text-[#7b8696]"
        >
          Trial length (days)
        </label>
        <input
          ref={inputRef}
          id="trial-days"
          type="number"
          inputMode="numeric"
          min={1}
          max={365}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError("");
          }}
          className="h-[40px] w-full rounded-[10px] border border-transparent bg-[#1f1f23] px-3 text-[13px] text-white outline-none transition focus:border-[#d6a06f]/60"
        />
        {error && <p className="m-0 mt-1 text-[10px] text-[#e5675d]">{error}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-[38px] cursor-pointer rounded-[8px] border border-[#2a2a2e] bg-[#1f1f23] px-5 text-[12px] font-medium text-[#b8b8b8] transition-colors hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-[38px] cursor-pointer rounded-[8px] border-none bg-gradient-to-br from-[#f2cba3] via-[#cf9d73] to-[#a2704a] px-5 text-[12px] font-medium text-white transition hover:brightness-110"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
};

// ─── Page ───
const Page = () => {
  const [trialDays, setTrialDays] = useState(7);
  const [editingTrial, setEditingTrial] = useState(false);

  const handleSaveTrial = (days: number) => {
    // TODO: call your API to save the free-trial length
    setTrialDays(days);
    setEditingTrial(false);
  };

  return (
    <div
      className={`${orbitron.variable} ${jura.variable} ${poppins.variable} min-h-screen bg-[#101010] pb-[43px] pl-[26px] pr-[23px] pt-[21px] font-[family-name:var(--font-poppins)]`}
    >
      {/* ── Heading ── */}
      <h1 className="m-0 font-[family-name:var(--font-orbitron)] text-[24px] font-bold leading-[30px] text-white">
        My Wallet
      </h1>
      <p className="m-0 mt-1 font-[family-name:var(--font-jura)] text-[10px] leading-[14px] text-[#5f5f5f]">
        Manage my earning
      </p>

      {/* ── Earning cards ── */}
      <div className="mr-2 mt-[35px] grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className={earningCard}>
          <div className="flex items-center gap-[14px]">
            <MoneyBagIcon />
            <div>
              <p className="m-0 text-[15px] font-normal leading-[22px] text-white">Total Earning</p>
              <p className="m-0 text-[18px] font-bold leading-[26px] text-white">{money(earnings.total)}</p>
            </div>
          </div>
        </div>

        <div className={earningCard}>
          <div className="flex items-center gap-3">
            <HandCheckIcon />
            <div>
              <p className="m-0 text-[15px] font-normal leading-[22px] text-white">Last Month Earning</p>
              <p className="m-0 text-[18px] font-bold leading-[26px] text-white">{money(earnings.lastMonth)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Subscription ── */}
      <section className="mt-5 rounded-[14px] border border-[#262626] bg-[#1a1a1a] pb-10">
        <header className="flex h-[38px] items-center border-b border-[#2a2a2a] pl-[19px] text-[11px] font-semibold text-[#ececec]">
          Subscription
        </header>

        <div className="mt-[13px] grid grid-cols-1 gap-6 px-6 md:grid-cols-3">
          {/* Free */}
          <div className={planCard}>
            <p className="m-0 text-[15px] font-medium leading-5 text-white">Free</p>
            <p className="m-0 mt-[5px] text-[13px] font-semibold leading-[18px] text-white">
              {trialDays} {trialDays === 1 ? "day" : "days"}
            </p>
            <button
              type="button"
              onClick={() => setEditingTrial(true)}
              aria-label="Edit free trial length"
              aria-haspopup="dialog"
              className="absolute bottom-[15px] right-[17px] flex h-[22px] w-[22px] cursor-pointer items-center justify-center rounded-full border-none bg-[#d1b060] p-0 text-[#2a2410] transition hover:brightness-110"
            >
              <FiEdit2 size={11} />
            </button>
          </div>

          {/* Monthly */}
          <div className={planCard}>
            <p className="m-0 text-[15px] font-medium leading-5 text-white">Monthly</p>
            <p className="m-0 mt-[5px] text-[13px] leading-[18px] text-white">
              <span className="font-semibold">{money(prices.monthly)}/</span>
              <span className="text-[12px] font-light text-[#d4d4d4]">month</span>
            </p>
          </div>

          {/* Yearly */}
          <div className={planCard}>
            <p className="m-0 text-[15px] font-medium leading-5 text-white">Yearly</p>
            <p className="m-0 mt-[5px] text-[13px] leading-[18px] text-white">
              <span className="font-semibold">{money(prices.yearly)}/</span>
              <span className="text-[12px] font-light text-[#d4d4d4]"> year</span>
              <span className="text-[12px] font-normal text-[#4ade80]"> (Save {yearlySavingPercent}%)</span>
            </p>
            <p className="m-0 mt-[5px] text-[11px] font-light leading-4 text-[#9a9a9a]">
              Only ${yearlyPerMonth}/ month
            </p>
          </div>
        </div>
      </section>

      {/* ── Edit free-trial modal ── */}
      {editingTrial && (
        <TrialModal days={trialDays} onClose={() => setEditingTrial(false)} onSave={handleSaveTrial} />
      )}
    </div>
  );
};

export default Page;