// app/(main)/(dashboard)/(admin)/admin/payments/page.tsx
"use client";

import React from "react";
import Link from "next/link";
import { FiDollarSign } from "react-icons/fi";
import { payments, type PaymentStatus } from "./data";

// ─── Stat cards (static, API data ashle replace korben) ───
const stats = [
  { title: "Total Collected", value: "$215", box: "bg-[#e6f7ec] text-[#22c55e]" },
  { title: "Pending", value: "$215", box: "bg-[#fdf0e0] text-[#f59e0b]" },
  { title: "Total Transactions", value: "2", box: "bg-[#e3eefc] text-[#2b7fff]" },
];

// ─── Styles ───
const gridCols =
  "grid grid-cols-[477fr_100fr_586fr_90fr_89fr] items-center pl-[13px]";

const statusStyles: Record<PaymentStatus, string> = {
  Paid: "border-[#22c55e] text-[#16a34a]",
  "Not Paid": "border-[#f97316] text-[#ea580c]",
};

const Page = () => {
  return (
    <div className="flex flex-col gap-[21px] p-[21px] font-sans">
      {/* ── Stat cards ── */}
      <div className="grid grid-cols-1 gap-[20px] md:grid-cols-3">
        {stats.map((s) => (
          <div
            key={s.title}
            className="relative h-[92px] rounded-[12px] border border-[#e2e2e2] bg-[#fafafa] pl-[13px] pt-[13px] shadow-[0_2px_8px_rgba(0,0,0,0.1)]"
          >
            <p className="m-0 text-[16px] font-bold uppercase leading-[20px] text-[#1a1a1a]">
              {s.title}
            </p>
            <p className="m-0 mt-[3px] text-[36px] font-bold leading-[44px] text-[#1a1a1a]">
              {s.value}
            </p>
            <span
              className={`absolute right-[13px] top-[14px] flex h-[33px] w-[33px] items-center justify-center rounded-[8px] ${s.box}`}
            >
              <FiDollarSign size={16} />
            </span>
          </div>
        ))}
      </div>

      {/* ── All Transactions ── */}
      <div className="overflow-hidden rounded-[16px] border border-[#dcdcdc] bg-[#fafafa]">
        <h2 className="m-0 flex h-[44px] items-center justify-center border-b border-[#dcdcdc] text-[16px] font-bold text-[#1a1a1a]">
          All Transactions
        </h2>

        <div className="overflow-x-auto">
          <div className="min-w-[900px]">
            {/* Head */}
            <div
              className={`${gridCols} h-[46px] border-b border-[#dcdcdc] text-[13px] font-bold uppercase text-[#666]`}
            >
              <span>Unit</span>
              <span>Amount</span>
              <span className="text-center">Status</span>
              <span>Date</span>
              <span>Action</span>
            </div>

            {/* Body */}
            <div className="pt-[6px]">
              {payments.map((p, i) => (
                <div
                  key={p.id}
                  className={`${gridCols} h-[40px] text-[12px] text-[#222] ${
                    i !== payments.length - 1 ? "border-b border-[#dcdcdc]" : ""
                  }`}
                >
                  <span className="truncate pr-2">{p.unit}</span>
                  {/* Screenshot-e "Amount" column-e name ache. Amount dekhate chaile {p.amount} likhun */}
                  <span className="truncate pr-2">{p.name}</span>

                  <span className="flex justify-center">
                    <span
                      className={`flex h-[22px] w-[73px] items-center justify-center rounded-[8px] border bg-white text-[10px] leading-none ${statusStyles[p.status]}`}
                    >
                      {p.status}
                    </span>
                  </span>

                  <span>{p.date}</span>

                  <span>
                    <Link
                      href={`/admin/payments/${p.id}`}
                      className="inline-flex h-[24px] items-center whitespace-nowrap rounded-[6px] border border-[#2b7fff] bg-[#eef4ff] px-[9px] text-[10px] font-bold text-[#2b7fff] no-underline transition-colors hover:bg-[#dfeaff]"
                    >
                      View details
                    </Link>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;