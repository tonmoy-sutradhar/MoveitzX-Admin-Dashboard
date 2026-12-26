// app/(main)/(dashboard)/(admin)/admin/wallet/page.tsx
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Orbitron, Jura, Poppins } from "next/font/google";
import { FiEdit2, FiX } from "react-icons/fi";
import QueryError from "../../../../../Components/Common/QueryError";
import { getErrorMessage } from "../../../../../lib/apiError";
import { formatMoney } from "../../../../../lib/format";
import {
  useGetWalletQuery,
  useUpdatePlansMutation,
  type Plan,
  type UpdatePlansBody,
} from "../../../../../redux/fetures/wallet/walletApi";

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

// ─── What can be edited on each plan (limits come from the API) ───
interface PlanField {
  title: string;
  label: string;
  field: keyof UpdatePlansBody;
  min: number;
  max: number;
  decimals: 0 | 2;
}

const planFields: Record<Plan["id"], PlanField> = {
  free: { title: "Edit Free Trial", label: "Trial length (days)", field: "trialDays", min: 0, max: 30, decimals: 0 },
  monthly: { title: "Edit Monthly Price", label: "Price (USD / month)", field: "monthlyPriceUsd", min: 0.5, max: 1000, decimals: 2 },
  yearly: { title: "Edit Yearly Price", label: "Price (USD / year)", field: "yearlyPriceUsd", min: 0.5, max: 10000, decimals: 2 },
};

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

// ─── Edit plan modal ───
const PlanModal = ({ plan, onClose }: { plan: Plan; onClose: () => void }) => {
  const { title, label, field, min, max, decimals } = planFields[plan.id];
  const [updatePlans, { isLoading: saving }] = useUpdatePlansMutation();
  const [value, setValue] = useState(String(plan.id === "free" ? plan.trialDays : plan.priceUsd));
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const n = Number(value);
    const validFormat = decimals === 0 ? /^\d+$/ : /^\d+(\.\d{1,2})?$/;
    if (!validFormat.test(value.trim()) || n < min || n > max) {
      setError(`Enter a ${decimals === 0 ? "whole number" : "price"} between ${min} and ${max}.`);
      return;
    }
    try {
      await updatePlans({ [field]: n }).unwrap();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    }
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
        aria-labelledby="plan-modal-title"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        noValidate
        className="modal-in w-full max-w-[380px] rounded-[18px] border border-[#d6a06f]/40 bg-[#131313] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.6)]"
      >
        <div className="flex items-center justify-between">
          <h2
            id="plan-modal-title"
            className="m-0 font-[family-name:var(--font-orbitron)] text-[16px] font-semibold leading-5 text-white"
          >
            {title}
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
          htmlFor="plan-value"
          className="mb-[6px] mt-5 block text-[10px] font-semibold uppercase leading-3 tracking-[0.6px] text-[#7b8696]"
        >
          {label}
        </label>
        <input
          ref={inputRef}
          id="plan-value"
          type="number"
          inputMode={decimals === 0 ? "numeric" : "decimal"}
          min={min}
          max={max}
          step={decimals === 0 ? 1 : 0.01}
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
            disabled={saving}
            className="h-[38px] cursor-pointer rounded-[8px] border-none bg-gradient-to-br from-[#f2cba3] via-[#cf9d73] to-[#a2704a] px-5 text-[12px] font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
};

const EditButton = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    aria-haspopup="dialog"
    className="absolute right-[17px] top-[15px] flex h-[22px] w-[22px] cursor-pointer items-center justify-center rounded-full border-none bg-[#d1b060] p-0 text-[#2a2410] transition hover:brightness-110"
  >
    <FiEdit2 size={11} />
  </button>
);

const PlanCard = ({ plan, onEdit }: { plan: Plan; onEdit: () => void }) => (
  <div className={planCard}>
    <p className="m-0 text-[15px] font-medium leading-5 text-white">{plan.name}</p>
    {plan.id === "free" ? (
      <p className="m-0 mt-[5px] text-[13px] font-semibold leading-[18px] text-white">
        {plan.trialDays} {plan.trialDays === 1 ? "day" : "days"}
      </p>
    ) : (
      <p className="m-0 mt-[5px] text-[13px] leading-[18px] text-white">
        <span className="font-semibold">{formatMoney(plan.priceUsd)}/</span>
        <span className="text-[12px] font-light text-[#d4d4d4]"> {plan.period}</span>
        {plan.id === "yearly" && plan.savePercent > 0 && (
          <span className="text-[12px] font-normal text-[#4ade80]"> (Save {plan.savePercent}%)</span>
        )}
      </p>
    )}
    {plan.id === "yearly" && (
      <p className="m-0 mt-[5px] text-[11px] font-light leading-4 text-[#9a9a9a]">
        Only {formatMoney(plan.monthlyEquivalentUsd)}/ month
      </p>
    )}
    <EditButton label={planFields[plan.id].title} onClick={onEdit} />
  </div>
);

// ─── Page ───
const Page = () => {
  const { data: wallet, error, refetch } = useGetWalletQuery(undefined, { refetchOnMountOrArgChange: true });
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const closeModal = useCallback(() => setEditingPlan(null), []);
  const money = (value?: number) => (value === undefined ? "—" : formatMoney(value, wallet?.currency));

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
              <p className="m-0 text-[18px] font-bold leading-[26px] text-white">{money(wallet?.totalEarning)}</p>
            </div>
          </div>
        </div>

        <div className={earningCard}>
          <div className="flex items-center gap-3">
            <HandCheckIcon />
            <div>
              <p className="m-0 text-[15px] font-normal leading-[22px] text-white">Last Month Earning</p>
              <p className="m-0 text-[18px] font-bold leading-[26px] text-white">{money(wallet?.lastMonthEarning)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Subscription ── */}
      <section className="mt-5 rounded-[14px] border border-[#262626] bg-[#1a1a1a] pb-10">
        <header className="flex h-[38px] items-center border-b border-[#2a2a2a] pl-[19px] text-[11px] font-semibold text-[#ececec]">
          Subscription
        </header>

        {wallet ? (
          <>
            <div className="mt-[13px] grid grid-cols-1 gap-6 px-6 md:grid-cols-3">
              {wallet.plans.map((plan) => (
                <PlanCard key={plan.id} plan={plan} onEdit={() => setEditingPlan(plan)} />
              ))}
            </div>
            <p className="m-0 mt-4 px-6 text-[11px] leading-4 text-[#7a7a7a]">{wallet.note}</p>
          </>
        ) : error ? (
          <QueryError error={error} onRetry={refetch} />
        ) : (
          <p className="m-0 pt-10 text-center text-[12px] text-[#6a6a6a]">Loading…</p>
        )}
      </section>

      {editingPlan && <PlanModal key={editingPlan.id} plan={editingPlan} onClose={closeModal} />}
    </div>
  );
};

export default Page;