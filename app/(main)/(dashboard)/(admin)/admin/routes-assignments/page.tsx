// app/(main)/(dashboard)/(admin)/admin/routes-assignments/page.tsx
"use client";

import React, { useMemo, useState } from "react";
import { FiCalendar, FiFilter, FiChevronDown } from "react-icons/fi";
import { LuBuilding2 } from "react-icons/lu";

// ─── Types ───
type RouteStatus = "In Progress" | "Not Started" | "Completed";
type StatusFilter = "All" | RouteStatus;
type DateFilter = "Today" | "Yesterday" | "This Week";

interface RouteRow {
  id: number;
  property: string;
  driver: string;
  status: RouteStatus;
  done: number;
  total: number;
}

// ─── Static data (replace with API data) ───
const routes: RouteRow[] = [
  { id: 1, property: "Sunset Ridge Apartments", driver: "John Martinez", status: "In Progress", done: 18, total: 32 },
  { id: 2, property: "Karotihc sokdhsj kdfds", driver: "Homes jak", status: "In Progress", done: 18, total: 32 },
  { id: 3, property: "Gaoesdes ksdof kdos", driver: "Balon uoler", status: "In Progress", done: 18, total: 32 },
  ...Array.from({ length: 10 }, (_, i) => ({
    id: i + 4,
    property: "Sunset Ridge Apartments",
    driver: "John Martinez",
    status: "In Progress" as RouteStatus,
    done: 18,
    total: 32,
  })),
];

const dateOptions: DateFilter[] = ["Today", "Yesterday", "This Week"];
const statusOptions: StatusFilter[] = ["All", "In Progress", "Not Started", "Completed"];

// ─── Styles ───
const gridCols =
  "grid grid-cols-[595fr_460fr_340fr_145fr] items-center pl-[14px]";

const statusStyles: Record<RouteStatus, string> = {
  "In Progress": "border-[#2b7fff] bg-white text-[#2b7fff]",
  "Not Started": "border-[#888] bg-white text-[#666]",
  Completed: "border-[#22c55e] bg-white text-[#16a34a]",
};

const topBtnClass =
  "flex h-[44px] cursor-pointer items-center gap-[9px] rounded-[14px] border border-[#dcdcdc] bg-white px-[19px] text-[15px] font-medium text-[#1a1a1a] transition-colors hover:bg-[#f4f4f4]";

const Page = () => {
  const [date, setDate] = useState<DateFilter>("Today");
  const [status, setStatus] = useState<StatusFilter>("All");
  const [dateOpen, setDateOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  const visible = useMemo(
    () => routes.filter((r) => status === "All" || r.status === status),
    [status]
  );

  return (
    <div className="flex flex-col gap-[22px] px-[23px] pb-[23px] pt-[20px] font-sans">
      {/* ── Top bar ── */}
      <div className="flex items-center gap-[15px]">
        {/* Date */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setDateOpen((p) => !p);
              setFilterOpen(false);
            }}
            className={`${topBtnClass} w-[107px] justify-center px-0`}
          >
            <FiCalendar size={17} />
            {date}
          </button>

          {dateOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setDateOpen(false)} />
              <div className="absolute left-0 z-20 mt-2 w-[150px] overflow-hidden rounded-[12px] border border-[#dcdcdc] bg-white py-1 shadow-[0_10px_30px_rgba(0,0,0,0.1)]">
                {dateOptions.map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => {
                      setDate(o);
                      setDateOpen(false);
                    }}
                    className={`block w-full cursor-pointer border-none bg-transparent px-4 py-2 text-left text-[13px] hover:bg-[#f4f4f4] ${
                      o === date ? "font-bold text-[#2b7fff]" : "text-[#444]"
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Filters */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setFilterOpen((p) => !p);
              setDateOpen(false);
            }}
            className={`${topBtnClass} w-[107px] justify-center px-0`}
          >
            <FiFilter size={17} />
            Filters
          </button>

          {filterOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setFilterOpen(false)} />
              <div className="absolute left-0 z-20 mt-2 w-[170px] overflow-hidden rounded-[12px] border border-[#dcdcdc] bg-white py-1 shadow-[0_10px_30px_rgba(0,0,0,0.1)]">
                <p className="m-0 px-4 pb-1 pt-2 text-[11px] font-bold uppercase text-[#666]">
                  Status
                </p>
                {statusOptions.map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => {
                      setStatus(o);
                      setFilterOpen(false);
                    }}
                    className={`block w-full cursor-pointer border-none bg-transparent px-4 py-2 text-left text-[13px] hover:bg-[#f4f4f4] ${
                      o === status ? "font-bold text-[#2b7fff]" : "text-[#444]"
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Table ── */}
      <div className="overflow-hidden rounded-[16px] border border-[#dcdcdc] bg-[#fafafa]">
        <div className="overflow-x-auto">
          <div className="min-w-[900px]">
            {/* Head */}
            <div
              className={`${gridCols} h-[44px] border-b border-[#dcdcdc] text-[14px] font-bold uppercase text-[#666]`}
            >
              <span>Property</span>
              <span>Driver</span>
              <span className="text-center">Status</span>
              <span className="text-center">Progress</span>
            </div>

            {/* Body */}
            <div className="pt-[8px]">
              {visible.length === 0 ? (
                <div className="flex h-[120px] items-center justify-center text-[13px] text-[#888]">
                  No routes found.
                </div>
              ) : (
                visible.map((r, i) => (
                  <div
                    key={r.id}
                    className={`${gridCols} min-h-[45px] py-[4px] text-[13px] text-[#222] ${
                      i !== visible.length - 1 ? "border-b border-[#dcdcdc]" : ""
                    }`}
                  >
                    <span className="flex items-center gap-[10px]">
                      <span className="flex h-[37px] w-[37px] shrink-0 items-center justify-center rounded-[9px] bg-[#e3f0ff] text-[#2b7fff]">
                        <LuBuilding2 size={18} />
                      </span>
                      <span className="truncate pr-2">{r.property}</span>
                    </span>

                    <span className="truncate pr-2">{r.driver}</span>

                    <span className="flex justify-center">
                      <span
                        className={`flex h-[24px] w-[82px] items-center justify-center rounded-[6px] border text-[11px] leading-none ${statusStyles[r.status]}`}
                      >
                        {r.status}
                      </span>
                    </span>

                    <span className="flex items-center justify-center gap-[10px]">
                      <span className="h-[7px] w-[93px] overflow-hidden rounded-full bg-[#e5e5e5]">
                        <span
                          className="block h-full rounded-full bg-[#2b7fff]"
                          style={{ width: `${(r.done / r.total) * 100}%` }}
                        />
                      </span>
                      <span className="text-[13px] text-[#444]">
                        {r.done} / {r.total}
                      </span>
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;