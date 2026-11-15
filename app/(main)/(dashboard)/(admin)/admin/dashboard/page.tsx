// app/(main)/(dashboard)/(admin)/admin/dashboard/page.tsx
import React from "react";
import type { IconType } from "react-icons";
import { FiCheckCircle, FiAlertCircle, FiDollarSign } from "react-icons/fi";

// ─── Types ───
type RouteStatus = "In Progress" | "Not Started" | "Completed";

interface StatCard {
  title: string;
  value: number;
  caption: string;
  icon: IconType;
  tone: "green" | "red";
}

interface ActiveRoute {
  property: string;
  driver: string;
  area: string;
  status: RouteStatus;
  done: number;
  total: number;
}

// ─── Static data (replace with API data) ───
const stats: StatCard[] = [
  { title: "Completed Today", value: 2, caption: "Routes finished", icon: FiCheckCircle, tone: "green" },
  { title: "Issues Reported", value: 2, caption: "Require attention", icon: FiAlertCircle, tone: "red" },
  { title: "Payments Collected", value: 2, caption: "Today", icon: FiDollarSign, tone: "green" },
];

const routes: ActiveRoute[] = [
  { property: "Sunset Ridge Apartments", driver: "John Martinez", area: "Mohakhali, Dhaka, Bangladesh", status: "In Progress", done: 18, total: 32 },
  { property: "Bride rage Apartments", driver: "Alin Jobsx", area: "Mirpur, Dhaka, Bangladesh", status: "Not Started", done: 18, total: 32 },
  { property: "Triders toll Apartments", driver: "Hoxes tell", area: "khilkhet, Dhaka, Bangladesh", status: "Not Started", done: 18, total: 32 },
  { property: "Sunset Ridge Apartments", driver: "John Martinez", area: "Uttara, Dhaka, Bangladesh", status: "Completed", done: 18, total: 32 },
  { property: "Sunset Ridge Apartments", driver: "John Martinez", area: "Gulshan, Dhaka, Bangladesh", status: "Completed", done: 18, total: 32 },
];

const issues = Array.from({ length: 5 }, (_, i) => ({
  id: i,
  unit: "Unit A101",
  type: "Missed Trash",
  property: "Sunset Ridge Apartments",
  location: "Building A - Floor 1",
  time: "5 mins ago",
}));

const payments = Array.from({ length: 6 }, (_, i) => ({
  id: i,
  unit: "Unit A101",
  time: "10 mins ago",
  amount: "$35",
  status: "Paid",
}));

// ─── Styles ───
const cardClass = "rounded-[14px] border border-[#e2e2e2] bg-white";

const statusStyles: Record<RouteStatus, string> = {
  "In Progress": "border-[#2b7fff] bg-[#eef5ff] text-[#2b7fff]",
  "Not Started": "border-[#888] bg-white text-[#666]",
  Completed: "border-[#22c55e] bg-white text-[#16a34a]",
};

const tableGrid =
  "grid grid-cols-[282fr_200fr_149fr_262fr_130fr] items-center pl-[11px]";

const Page = () => {
  return (
    <div className="flex flex-col gap-[16px] p-[13px] font-sans">
      {/* ── Stat cards ── */}
      <div className="grid grid-cols-1 gap-[15px] md:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const green = stat.tone === "green";
          return (
            <div
              key={stat.title}
              className={`${cardClass} flex h-[72px] justify-between rounded-[12px] pl-[11px] pr-[10px] shadow-[0_2px_8px_rgba(0,0,0,0.08)]`}
            >
              <div className="pt-[9px]">
                <p className="m-0 text-[14px] font-bold leading-[18px] text-[#1a1a1a]">
                  {stat.title}
                </p>
                <p className="m-0 mt-[2px] text-[28px] font-bold leading-[34px] text-[#1a1a1a]">
                  {stat.value}
                </p>
              </div>
              <div className="flex flex-col items-end pt-[11px]">
                <span
                  className={`flex h-[31px] w-[31px] items-center justify-center rounded-[8px] border ${
                    green
                      ? "border-[#86efac] bg-[#e6fbe9] text-[#16a34a]"
                      : "border-[#fca5a5] bg-[#ffe3e3] text-[#ef4444]"
                  }`}
                >
                  <Icon size={16} />
                </span>
                <span className="mt-[6px] text-[11px] leading-[14px] text-[#888]">
                  {stat.caption}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Active Routes ── */}
      <div className={`${cardClass} overflow-hidden`}>
        <div className="flex h-[35px] items-center justify-between pl-[11px] pr-[10px]">
          <h2 className="m-0 text-[14px] font-bold text-[#1a1a1a]">Active Routes</h2>
          <button
            type="button"
            className="cursor-pointer border-none bg-transparent p-0 text-[11px] text-[#888] hover:text-[#2b7fff]"
          >
            See All
          </button>
        </div>

        <div className="overflow-x-auto border-t border-[#e2e2e2]">
          <div className="min-w-[760px]">
            {/* Table head */}
            <div className={`${tableGrid} h-[35px] border-b border-[#e2e2e2] pt-[8px] text-[11px] font-bold uppercase text-[#666]`}>
              <span>Property</span>
              <span>Driver</span>
              <span>Area</span>
              <span className="text-center">Status</span>
              <span className="text-center">Progress</span>
            </div>

            {/* Table body */}
            <div className="pt-[5px]">
              {routes.map((route, i) => (
                <div
                  key={i}
                  className={`${tableGrid} h-[30.5px] text-[11px] text-[#222] ${
                    i !== routes.length - 1 ? "border-b border-[#e2e2e2]" : ""
                  }`}
                >
                  <span className="truncate pr-2">{route.property}</span>
                  <span className="truncate pr-2">{route.driver}</span>
                  <span className="truncate pr-2">{route.area}</span>
                  <span className="flex justify-center">
                    <span
                      className={`rounded-[4px] border px-[6px] py-[1px] text-[9px] leading-[12px] ${statusStyles[route.status]}`}
                    >
                      {route.status}
                    </span>
                  </span>
                  <span className="flex items-center justify-center gap-2">
                    <span className="h-[6px] w-[64px] overflow-hidden rounded-full bg-[#e5e5e5]">
                      <span
                        className="block h-full rounded-full bg-[#2b7fff]"
                        style={{ width: `${(route.done / route.total) * 100}%` }}
                      />
                    </span>
                    <span className="text-[11px] text-[#444]">
                      {route.done} / {route.total}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Recent Issues + Recent Payments ── */}
      <div className="grid grid-cols-1 items-start gap-[16px] lg:grid-cols-2">
        {/* Recent Issues */}
        <div className={`${cardClass} overflow-hidden`}>
          <h2 className="m-0 flex h-[34px] items-center justify-center border-b border-[#e2e2e2] text-[14px] font-bold text-[#1a1a1a]">
            Recent Issues
          </h2>
          {issues.map((issue, i) => (
            <div
              key={issue.id}
              className={`flex h-[64px] items-start gap-[8px] pl-[11px] pr-[11px] pt-[15px] ${
                i !== issues.length - 1 ? "border-b border-[#e2e2e2]" : ""
              }`}
            >
              <span className="mt-[3px] flex h-[25px] w-[25px] shrink-0 items-center justify-center rounded-[6px] bg-[#ffe0e0] text-[#ef4444]">
                <FiAlertCircle size={13} />
              </span>
              <div>
                <p className="m-0 text-[11px] font-bold leading-[15px] text-[#1a1a1a]">
                  {issue.unit}{" "}
                  <span className="font-normal text-[#ef4444]">• </span>
                  <span className="text-[10px] font-medium text-[#ef4444]">{issue.type}</span>
                </p>
                <p className="m-0 text-[10px] leading-[15px] text-[#888]">{issue.property}</p>
                <p className="m-0 text-[10px] leading-[15px] text-[#888]">
                  {issue.location} • {issue.time}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Payments */}
        <div className={`${cardClass} overflow-hidden`}>
          <h2 className="m-0 flex h-[34px] items-center justify-center border-b border-[#e2e2e2] text-[14px] font-bold text-[#1a1a1a]">
            Recent Payments
          </h2>
          {payments.map((payment, i) => (
            <div
              key={payment.id}
              className={`flex h-[55.5px] items-start justify-between pl-[11px] pr-[10px] pt-[14px] ${
                i !== payments.length - 1 ? "border-b border-[#e2e2e2]" : ""
              }`}
            >
              <div className="flex items-start gap-[8px]">
                <span className="flex h-[25px] w-[25px] shrink-0 items-center justify-center rounded-[6px] bg-[#dbeafe] text-[#2b7fff]">
                  <FiDollarSign size={13} />
                </span>
                <div>
                  <p className="m-0 text-[11px] font-bold leading-[15px] text-[#1a1a1a]">
                    {payment.unit}
                  </p>
                  <p className="m-0 mt-[3px] text-[10px] leading-[15px] text-[#888]">
                    {payment.time}
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[12px] font-bold leading-[15px] text-[#1a1a1a]">
                  {payment.amount}
                </span>
                <span className="mt-[3px] rounded-[4px] bg-[#dcfce7] px-[6px] py-[1px] text-[9px] leading-[12px] text-[#16a34a]">
                  {payment.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Page;