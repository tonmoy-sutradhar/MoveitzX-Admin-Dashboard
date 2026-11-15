// app/(main)/(dashboard)/(admin)/admin/issues/page.tsx
import React from "react";
import Link from "next/link";
import { FiAlertCircle } from "react-icons/fi";
import { issues } from "./data";

const Page = () => {
  return (
    <div className="grid grid-cols-1 gap-[21px] p-[20px] font-sans sm:grid-cols-2 xl:grid-cols-4">
      {issues.map((issue) => (
        <div
          key={issue.id}
          className="flex h-[182px] flex-col rounded-[14px] border border-[#dcdcdc] bg-[#fafafa] px-[13px] pt-[12px]"
        >
          {/* Top: icon + title + badge */}
          <div className="flex items-start gap-[14px]">
            <span className="mt-[6px] flex h-[41px] w-[41px] shrink-0 items-center justify-center rounded-[10px] bg-[#fde9e7] text-[#ef4444]">
              <FiAlertCircle size={20} />
            </span>
            <div>
              <p className="m-0 text-[16px] font-bold leading-[20px] text-[#666]">
                {issue.unit}
              </p>
              <span className="mt-[8px] inline-flex h-[21px] items-center rounded-[6px] border border-[#ef4444] bg-white px-[6px] text-[10px] leading-none text-[#ef4444]">
                {issue.type}
              </span>
            </div>
          </div>

          {/* Info */}
          <p className="m-0 mt-[10px] text-[14px] leading-[20px] text-[#777]">
            Property: <span className="ml-[5px]">{issue.property}</span>
          </p>
          <p className="m-0 mt-[9px] text-[14px] leading-[20px] text-[#777]">
            Location: <span className="ml-[5px]">{issue.location}</span>
          </p>

          {/* Button */}
          <Link
            href={`/admin/issues/${issue.id}`}
            className="mt-[9px] flex h-[41px] items-center justify-center rounded-[8px] bg-[#2b7fff] text-[14px] text-white no-underline transition-colors hover:bg-[#1f6fee]"
          >
            View Details
          </Link>
        </div>
      ))}
    </div>
  );
};

export default Page;