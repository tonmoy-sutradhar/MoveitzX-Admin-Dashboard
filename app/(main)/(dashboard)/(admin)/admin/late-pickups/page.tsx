// app/(main)/(dashboard)/(admin)/admin/late-pickups/page.tsx
"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { FiCheck, FiX, FiEye } from "react-icons/fi";
import {
  latePickups,
  type LatePickup,
  type PaymentStatus,
  type RequestStatus,
} from "./data";

type Filter = "All" | RequestStatus;

// ─── Stat cards (static, API data ashle replace korben) ───
const stats = [
  { label: "Awaiting approval", value: "6", caption: "Needs review", color: "text-[#ea580c]" },
  { label: "Approved", value: "14", caption: "Driver notified", color: "text-[#16a34a]" },
  { label: "Declined", value: "2", caption: "Tenant notified", color: "text-[#dc2626]" },
  { label: "Late pickup revenue", value: "$315", caption: "Today", color: "text-[#1a1a1a]" },
];

const filters: Filter[] = ["All", "Awaiting Approval", "Approved", "Declined"];

// ─── Styles ───
const gridCols =
  "grid grid-cols-[99fr_172fr_189fr_131fr_67fr_148fr_107fr_147fr_227fr] items-center pl-[13px]";

const paymentStyles: Record<PaymentStatus, string> = {
  Paid: "bg-[#dcfce7] text-[#16a34a]",
  "Not paid": "bg-[#f1f3f9] text-[#f06565]",
};

const statusStyles: Record<RequestStatus, string> = {
  "Awaiting Approval": "bg-[#ffedd5] text-[#ea580c]",
  Approved: "bg-[#dcfce7] text-[#16a34a]",
  Declined: "bg-[#fee2e2] text-[#dc2626]",
};

const Page = () => {
  const [rows, setRows] = useState<LatePickup[]>(latePickups);
  const [filter, setFilter] = useState<Filter>("Awaiting Approval");

  const visible = useMemo(
    () => rows.filter((r) => filter === "All" || r.status === filter),
    [rows, filter]
  );

  const updateStatus = (id: string, status: RequestStatus) => {
    // TODO: call your API to approve / decline
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  return (
    <div className="flex flex-col gap-[19px] p-[19px] font-sans">
      {/* ── Stat cards ── */}
      <div className="grid grid-cols-1 gap-[19px] sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="h-[98px] rounded-[14px] border border-[#dcdcdc] bg-white px-[16px] pt-[16px]"
          >
            <p className="m-0 text-[13px] leading-[16px] text-[#777]">{s.label}</p>
            <p className={`m-0 mt-[3px] text-[28px] font-bold leading-[34px] ${s.color}`}>
              {s.value}
            </p>
            <p className="m-0 mt-[2px] text-[11px] leading-[14px] text-[#777]">{s.caption}</p>
          </div>
        ))}
      </div>

      {/* ── Filter pills ── */}
      <div className="flex flex-wrap items-center gap-[7px]">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`h-[28px] cursor-pointer rounded-full border px-[13px] text-[12px] font-bold transition-colors ${
              filter === f
                ? "border-[#2b7fff] bg-[#2b7fff] text-white"
                : "border-[#dcdcdc] bg-white text-[#666] hover:bg-[#f4f4f4]"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* ── Table ── */}
      <div className="overflow-hidden rounded-[12px] border border-[#dcdcdc] bg-white">
        <div className="overflow-x-auto">
          <div className="min-w-[1100px]">
            {/* Head */}
            <div className={`${gridCols} h-[31px] bg-[#fafafa] text-[11px] font-bold text-[#666]`}>
              <span>Request ID</span>
              <span>Tenant</span>
              <span>Property</span>
              <span>Building / Floor</span>
              <span>Unit</span>
              <span>Requested</span>
              <span>Payment</span>
              <span>Status</span>
              <span>Actions</span>
            </div>

            {/* Body */}
            {visible.length === 0 ? (
              <div className="flex h-[120px] items-center justify-center text-[13px] text-[#888]">
                No requests found.
              </div>
            ) : (
              visible.map((r, i) => (
                <div
                  key={r.id}
                  className={`${gridCols} h-[48px] text-[12.5px] text-[#1a1a1a] ${
                    i !== visible.length - 1 ? "border-b border-[#e5e5e5]" : ""
                  }`}
                >
                  <span>{r.id}</span>
                  <span className="truncate pr-2">{r.tenant}</span>
                  <span className="truncate pr-2">{r.property}</span>
                  <span>{r.building}</span>
                  <span>{r.unit}</span>
                  <span>{r.requested}</span>

                  <span>
                    <span
                      className={`inline-flex h-[18px] items-center rounded-full px-[9px] text-[11px] font-bold ${paymentStyles[r.payment]}`}
                    >
                      {r.payment}
                    </span>
                  </span>

                  <span>
                    <span
                      className={`inline-flex h-[18px] items-center rounded-full px-[9px] text-[11px] font-bold ${statusStyles[r.status]}`}
                    >
                      {r.status}
                    </span>
                  </span>

                  {/* Actions */}
                  <span className="flex items-center gap-[4px]">
                    {r.status === "Awaiting Approval" && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateStatus(r.id, "Approved")}
                          aria-label={`Approve ${r.id}`}
                          className="flex h-[25px] w-[25px] cursor-pointer items-center justify-center rounded-[6px] border-none bg-[#dcfce7] text-[#16a34a] transition-colors hover:bg-[#c6f6d5]"
                        >
                          <FiCheck size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateStatus(r.id, "Declined")}
                          aria-label={`Decline ${r.id}`}
                          className="flex h-[25px] w-[25px] cursor-pointer items-center justify-center rounded-[6px] border-none bg-[#fee2e2] text-[#dc2626] transition-colors hover:bg-[#fecaca]"
                        >
                          <FiX size={14} />
                        </button>
                      </>
                    )}
                    <Link
                      href={`/admin/late-pickups/${r.id}`}
                      aria-label={`View ${r.id}`}
                      className="flex h-[25px] w-[25px] items-center justify-center rounded-[6px] bg-[#eef4ff] text-[#2b7fff] transition-colors hover:bg-[#dfeaff]"
                    >
                      <FiEye size={14} />
                    </Link>
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;