// app/(main)/(dashboard)/(admin)/admin/late-pickups/[id]/page.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FiCheck, FiX } from "react-icons/fi";
import { latePickups } from "../data";

// ─── Styles ───
const cardClass = "rounded-[14px] border border-[#dcdcdc] bg-white px-[16px] pb-[14px] pt-[17px]";
const titleClass = "m-0 text-[16px] font-bold leading-[20px] text-[#1a1a1a]";

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex min-h-[24px] items-center justify-between text-[13px]">
    <span className="text-[#777]">{label}</span>
    <span className="text-right text-[#1a1a1a]">{children}</span>
  </div>
);

const Page = () => {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const request = latePickups.find((r) => r.id === params.id);

  const [note, setNote] = useState("");
  const [loading, setLoading] = useState<"approve" | "decline" | null>(null);

  if (!request) {
    return (
      <div className="flex flex-col items-center gap-3 p-[40px] font-sans">
        <p className="m-0 text-[14px] text-[#666]">Request not found.</p>
        <Link href="/admin/late-pickups" className="text-[13px] font-bold text-[#2b7fff]">
          Back to Late Pickups
        </Link>
      </div>
    );
  }

  const pending = request.status === "Awaiting Approval";
  const paid = request.payment === "Paid";

  const handleDecision = async (decision: "approve" | "decline") => {
    setLoading(decision);
    try {
      // TODO: call your API with { id: request.id, decision, note }
      console.log({ id: request.id, decision, note });
      router.push("/admin/late-pickups");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="grid grid-cols-1 items-start gap-[19px] p-[19px] font-sans lg:grid-cols-[861fr_415fr]">
      {/* ── Left column ── */}
      <div className="flex flex-col gap-[20px]">
        <div className={cardClass}>
          <h2 className={titleClass}>Request details</h2>
          <div className="mt-[6px]">
            <Row label="Tenant">{request.tenant}</Row>
            <Row label="Property">{request.propertyFull}</Row>
            <Row label="Building / Floor">{request.buildingFull}</Row>
            <Row label="Unit">{request.unit}</Row>
            <Row label="Request date">{request.requestDate}</Row>
            <Row label="Service type">Late pickup</Row>
          </div>
        </div>

        <div className={cardClass}>
          <h2 className={titleClass}>Payment</h2>
          <div className="mt-[6px]">
            <Row label="Transaction ID">{request.transactionId}</Row>
            <Row label="Amount">{request.amount}</Row>
            <Row label="Method">{request.method}</Row>
            <Row label="Status">
              <span
                className={`inline-flex h-[18px] items-center rounded-full px-[9px] text-[11px] font-bold ${
                  paid ? "bg-[#dcfce7] text-[#16a34a]" : "bg-[#f1f3f9] text-[#f06565]"
                }`}
              >
                {request.payment}
              </span>
            </Row>
          </div>
        </div>
      </div>

      {/* ── Right column ── */}
      <div className="flex flex-col gap-[20px]">
        <div className={cardClass}>
          <h2 className={titleClass}>Review request</h2>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add an internal note (optional)"
            disabled={!pending}
            className="mt-[9px] block h-[72px] w-full resize-none rounded-[8px] border border-[#dcdcdc] bg-white px-[10px] py-[8px] text-[13px] text-[#1a1a1a] outline-none transition placeholder:text-[#888] focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20 disabled:bg-[#fafafa]"
          />

          <div className="mt-[11px] flex gap-[10px]">
            <button
              type="button"
              disabled={!pending || loading !== null}
              onClick={() => handleDecision("approve")}
              className="flex h-[29px] flex-1 cursor-pointer items-center justify-center gap-[7px] rounded-[6px] border border-[#16a34a] bg-[#16a34a] text-[13px] font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FiCheck size={14} />
              {loading === "approve" ? "Approving..." : "Approve"}
            </button>
            <button
              type="button"
              disabled={!pending || loading !== null}
              onClick={() => handleDecision("decline")}
              className="flex h-[29px] flex-1 cursor-pointer items-center justify-center gap-[7px] rounded-[6px] border border-[#dc2626] bg-white text-[13px] font-bold text-[#dc2626] transition-colors hover:bg-[#fef2f2] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FiX size={14} />
              {loading === "decline" ? "Declining..." : "Decline"}
            </button>
          </div>

          <p className="m-0 mt-[10px] text-[11px] leading-[13px] text-[#777]">
            Approve: driver is notified and a service task is created. Decline: tenant is
            notified and payment status is updated per business rules.
          </p>
        </div>

        <div className={cardClass}>
          <h2 className={titleClass}>Activity</h2>
          <div className="mt-[6px]">
            <Row label="Request submitted">{request.time}</Row>
            {paid && <Row label="Payment received">{request.time}</Row>}
            <Row label={pending ? "Awaiting admin review" : `Request ${request.status.toLowerCase()}`}>
              {pending ? "Now" : "—"}
            </Row>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;