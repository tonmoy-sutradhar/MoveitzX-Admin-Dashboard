// app/(main)/(dashboard)/(admin)/admin/issues/[id]/page.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FiCamera, FiCheck, FiChevronDown, FiClock } from "react-icons/fi";
import { issues, type IssueStatus } from "../data";

// ─── Styles ───
const cardClass = "rounded-[14px] border border-[#dcdcdc] bg-white px-[18px]";
const titleClass = "m-0 text-[16px] font-bold leading-[20px] text-[#1a1a1a]";

const steps: IssueStatus[] = ["Submitted", "Under review", "Resolved", "Closed"];
const updateOptions: IssueStatus[] = ["Under review", "Resolved", "Closed"];

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex h-[26.5px] items-center justify-between text-[13px]">
    <span className="text-[#777]">{label}</span>
    <span className="text-right text-[#1a1a1a]">{children}</span>
  </div>
);

const Page = () => {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const issue = issues.find((i) => i.id === params.id);

  const [status, setStatus] = useState<IssueStatus>("Resolved");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  if (!issue) {
    return (
      <div className="flex flex-col items-center gap-3 p-[40px] font-sans">
        <p className="m-0 text-[14px] text-[#666]">Issue not found.</p>
        <Link href="/admin/issues" className="text-[13px] font-bold text-[#2b7fff]">
          Back to Issues
        </Link>
      </div>
    );
  }

  const current = steps.indexOf(issue.status);

  const subtitle = (step: IssueStatus) => {
    if (step === "Submitted") return issue.submittedAt;
    if (step === "Under review") return "Assigned to you";
    return null;
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    try {
      // TODO: your API call to update the issue
      console.log({ id: issue.id, status, note });
      router.push("/admin/issues");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 items-start gap-[22px] p-[20px] font-sans lg:grid-cols-[954fr_460fr]">
      {/* ── Left column ── */}
      <div className="flex flex-col gap-[22px]">
        <div className={`${cardClass} pb-[12px] pt-[17px]`}>
          <h2 className={titleClass}>Issue details</h2>
          <div className="mt-[6px]">
            <Row label="Issue type">{issue.issueType}</Row>
            <Row label="Reporter">{issue.reporter}</Row>
            <Row label="Property">{issue.property}</Row>
            <Row label="Building / Floor">{issue.building}</Row>
            <Row label="Unit">{issue.unitNo}</Row>
            <Row label="Date">{issue.date}</Row>
          </div>
        </div>

        <div className={`${cardClass} pb-[18px] pt-[18px]`}>
          <h2 className={titleClass}>Description</h2>
          <p className="m-0 mt-[10px] text-[13px] leading-[18px] text-[#777]">
            {issue.description}
          </p>
          <div className="mt-[10px] flex gap-[11px]">
            {[0, 1].map((n) => (
              <div
                key={n}
                className="flex h-[97px] w-[141px] items-center justify-center rounded-[10px] bg-[#e5e5e5] text-[#777]"
              >
                <FiCamera size={18} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right column: Status ── */}
      <form onSubmit={handleUpdate} className={`${cardClass} pb-[17px] pt-[18px]`}>
        <h2 className={titleClass}>Status</h2>

        {/* Timeline */}
        <div className="mt-[11px] flex flex-col gap-[11px]">
          {steps.map((step, idx) => {
            const done = idx < current || (idx === current && idx === steps.length - 1);
            const active = idx === current && !done;
            const sub = subtitle(step);

            return (
              <div
                key={step}
                className={`flex items-start gap-[10px] ${sub ? "min-h-[30px]" : "min-h-[20px] items-center"}`}
              >
                <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center">
                  {done ? (
                    <FiCheck size={18} className="text-[#16a34a]" />
                  ) : active ? (
                    <FiClock size={18} className="text-[#2b7fff]" />
                  ) : (
                    <span className="block h-[12px] w-[12px] rounded-full border-[1.5px] border-[#d4d4d4]" />
                  )}
                </span>
                <div>
                  <p
                    className={`m-0 text-[13px] font-bold leading-[16px] ${
                      idx > current ? "text-[#777]" : "text-[#1a1a1a]"
                    }`}
                  >
                    {step}
                  </p>
                  {sub && (
                    <p className="m-0 text-[11px] leading-[14px] text-[#777]">{sub}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Update status */}
        <label
          htmlFor="status"
          className="mt-[11px] block text-[11px] font-bold leading-[14px] text-[#666]"
        >
          Update status
        </label>
        <div className="relative">
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as IssueStatus)}
            className="mt-[5px] block h-[37px] w-full cursor-pointer appearance-none rounded-[10px] border border-[#dcdcdc] bg-white px-[11px] pr-9 text-[13px] text-[#1a1a1a] outline-none transition focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20"
          >
            {updateOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
          <FiChevronDown
            size={14}
            className="pointer-events-none absolute right-[14px] top-1/2 -translate-y-1/2 text-[#666]"
          />
        </div>

        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Resolution note (visible to tenant)"
          className="mt-[12px] block h-[71px] w-full resize-none rounded-[10px] border border-[#dcdcdc] bg-white px-[11px] py-[9px] text-[13px] text-[#1a1a1a] outline-none transition placeholder:text-[#888] focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20"
        />

        <div className="mt-[12px] flex justify-end gap-[10px]">
          <button
            type="button"
            onClick={() => router.push("/admin/issues")}
            className="h-[34px] cursor-pointer rounded-[8px] border border-[#dcdcdc] bg-white px-[15px] text-[13px] font-bold text-[#1a1a1a] transition-colors hover:bg-[#f4f4f4]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="h-[32px] cursor-pointer rounded-[8px] border-none bg-[#2b7fff] px-[15px] text-[13px] font-bold text-white transition-colors hover:bg-[#1f6fee] disabled:opacity-70"
          >
            {loading ? "Updating..." : "Update Issue"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Page;