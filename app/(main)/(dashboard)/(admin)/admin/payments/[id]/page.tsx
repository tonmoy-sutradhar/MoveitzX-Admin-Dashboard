// app/(main)/(dashboard)/(admin)/admin/payments/[id]/page.tsx
"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { payments } from "../data";

// ─── Styles ───
const cardClass = "rounded-[14px] border border-[#dcdcdc] bg-white px-[16px] pb-[14px] pt-[16px]";
const titleClass = "m-0 text-[16px] font-bold leading-[20px] text-[#1a1a1a]";

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex min-h-[23.5px] items-center justify-between text-[12px]">
    <span className="text-[#777]">{label}</span>
    <span className="text-right text-[#1a1a1a]">{children}</span>
  </div>
);

const Page = () => {
  const params = useParams<{ id: string }>();
  const payment = payments.find((p) => p.id === params.id);

  if (!payment) {
    return (
      <div className="flex flex-col items-center gap-3 p-[40px] font-sans">
        <p className="m-0 text-[14px] text-[#666]">Transaction not found.</p>
        <Link href="/admin/payments" className="text-[13px] font-bold text-[#2b7fff]">
          Back to Payments
        </Link>
      </div>
    );
  }

  const paid = payment.status === "Paid";

  return (
    <div className="grid grid-cols-1 items-start gap-[19px] p-[19px] font-sans lg:grid-cols-2">
      {/* ── Transaction ── */}
      <div className={cardClass}>
        <h2 className={titleClass}>Transaction</h2>
        <div className="mt-[6px]">
          <Row label="Transaction ID">{payment.id}</Row>
          <Row label="Amount">{payment.amount}</Row>
          <Row label="Date">{payment.fullDate}</Row>
          <Row label="Status">
            <span
              className={`inline-flex h-[18px] items-center rounded-full px-[9px] text-[11px] font-bold ${
                paid ? "bg-[#dcfce7] text-[#16a34a]" : "bg-[#ffedd5] text-[#ea580c]"
              }`}
            >
              {paid ? "Approved" : "Pending"}
            </span>
          </Row>
        </div>
      </div>

      {/* ── Related ── */}
      <div className={cardClass}>
        <h2 className={titleClass}>Related</h2>
        <div className="mt-[6px]">
          <Row label="Tenant">{payment.tenant}</Row>
          <Row label="Property">{payment.property}</Row>
          <Row label="Unit">{payment.unitLabel}</Row>
          <Row label="Late pickup request">
            <Link
              href={`/admin/late-pickups/${payment.requestId}`}
              className="text-[#1a1a1a] no-underline hover:text-[#2b7fff] hover:underline"
            >
              {payment.requestId}
            </Link>
          </Row>
        </div>
      </div>
    </div>
  );
};

export default Page;