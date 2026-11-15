// app/(main)/(dashboard)/(admin)/admin/drivers/page.tsx
"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { FiSearch, FiPlus, FiEye } from "react-icons/fi";
import { LuPencilLine } from "react-icons/lu";

// ─── Types ───
type DriverStatus = "Active" | "Inactive";
type Filter = "All" | DriverStatus;

interface Driver {
  id: number;
  name: string;
  email: string;
  property: string;
  building: string;
  status: DriverStatus;
}

// ─── Static data (replace with API data) ───
const initialDrivers: Driver[] = [
  { id: 1, name: "Maria Lopez", email: "maria.lopez@mail.com", property: "Sunset Ridge Apts", building: "Bldg A F3", status: "Active" },
  { id: 2, name: "James Carter", email: "j.carter@mail.com", property: "Sunset Ridge Apts", building: "Bldg B F1", status: "Active" },
  { id: 3, name: "Priya Nair", email: "priya.n@mail.com", property: "Oak Park Residences", building: "Bldg A F5", status: "Active" },
  { id: 4, name: "Tom Becker", email: "tom.b@mail.com", property: "Maple Court", building: "Bldg C F2", status: "Inactive" },
  { id: 5, name: "Aisha Khan", email: "aisha.k@mail.com", property: "Sunset Ridge Apts", building: "Bldg A F2", status: "Active" },
  { id: 6, name: "Luis Romero", email: "luis.r@mail.com", property: "Lakeview Towers", building: "Bldg A F7", status: "Active" },
];

const filters: Filter[] = ["All", "Active", "Inactive"];

// ─── Styles ───
const gridCols =
  "grid grid-cols-[186fr_222fr_204fr_142fr_116fr_90fr_451fr] items-center pl-[15px]";

const statusStyles: Record<DriverStatus, string> = {
  Active: "bg-[#dcfce7] text-[#16a34a]",
  Inactive: "bg-[#efefef] text-[#666]",
};

const Page = () => {
  const [drivers, setDrivers] = useState<Driver[]>(initialDrivers);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return drivers.filter((d) => {
      const matchesFilter = filter === "All" || d.status === filter;
      const matchesQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.email.toLowerCase().includes(q) ||
        d.property.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [drivers, query, filter]);

  const toggleAccount = (id: number) => {
    // TODO: call your API to enable/disable the account
    setDrivers((prev) =>
      prev.map((d) =>
        d.id === id
          ? { ...d, status: d.status === "Active" ? "Inactive" : "Active" }
          : d
      )
    );
  };

  return (
    <div className="flex flex-col gap-[22px] px-[21px] pb-[21px] pt-[20px] font-sans">
      {/* ── Top bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-[11px]">
          <div className="relative w-full sm:w-[316px]">
            <FiSearch
              size={14}
              className="pointer-events-none absolute left-[14px] top-1/2 -translate-y-1/2 text-[#666]"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search drivers"
              className="h-[33px] w-full rounded-[10px] border border-[#dcdcdc] bg-white pl-[34px] pr-3 text-[12.5px] text-[#1a1a1a] outline-none transition placeholder:text-[#777] focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20"
            />
          </div>

          <div className="flex items-center gap-[7px]">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`h-[28px] cursor-pointer rounded-full border px-[15px] text-[12px] font-bold transition-colors ${
                  filter === f
                    ? "border-[#2b7fff] bg-[#2b7fff] text-white"
                    : "border-[#dcdcdc] bg-white text-[#666] hover:bg-[#f4f4f4]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <Link
          href="/admin/drivers/add"
          className="flex h-[31px] w-[123px] cursor-pointer items-center justify-center gap-[7px] rounded-[8px] bg-[#2b7fff] text-[12px] font-bold text-white no-underline transition-colors hover:bg-[#1f6fee]"
        >
          <FiPlus size={14} />
          Add Drivers
        </Link>
      </div>

      {/* ── Table ── */}
      <div className="overflow-hidden rounded-[12px] border border-[#dcdcdc] bg-white">
        <div className="overflow-x-auto">
          <div className="min-w-[1000px]">
            {/* Head */}
            <div
              className={`${gridCols} h-[34px] bg-[#fafafa] text-[11px] font-bold text-[#666]`}
            >
              <span>Name</span>
              <span>Email</span>
              <span>Assigned Properties</span>
              <span>Assigned Building</span>
              <span>Status</span>
              <span>Account</span>
              <span>Actions</span>
            </div>

            {/* Body */}
            {visible.length === 0 ? (
              <div className="flex h-[120px] items-center justify-center text-[13px] text-[#888]">
                No drivers found.
              </div>
            ) : (
              visible.map((d, i) => {
                const active = d.status === "Active";
                return (
                  <div
                    key={d.id}
                    className={`${gridCols} h-[52px] text-[12.5px] text-[#1a1a1a] ${
                      i !== visible.length - 1 ? "border-b border-[#e5e5e5]" : ""
                    }`}
                  >
                    <span className="truncate pr-2">{d.name}</span>
                    <span className="truncate pr-2">{d.email}</span>
                    <span className="truncate pr-2">{d.property}</span>
                    <span className="truncate pr-2">{d.building}</span>

                    <span>
                      <span
                        className={`inline-flex h-[19px] items-center rounded-full px-[9px] text-[11px] font-bold ${statusStyles[d.status]}`}
                      >
                        {d.status}
                      </span>
                    </span>

                    {/* Account toggle */}
                    <span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={active}
                        aria-label={`Toggle account for ${d.name}`}
                        onClick={() => toggleAccount(d.id)}
                        className={`relative h-[25px] w-[42px] cursor-pointer rounded-full border-none transition-colors ${
                          active ? "bg-[#2b7fff]" : "bg-[#d4d4d4]"
                        }`}
                      >
                        <span
                          className={`absolute top-[2px] h-[21px] w-[21px] rounded-full bg-white shadow transition-all ${
                            active ? "left-[19px]" : "left-[2px]"
                          }`}
                        />
                      </button>
                    </span>

                    {/* Actions */}
                    <span className="flex items-center gap-[6px]">
                      <Link
                        href={`/admin/drivers/${d.id}/edit`}
                        aria-label={`Edit ${d.name}`}
                        className="flex h-[26px] w-[26px] items-center justify-center rounded-[7px] bg-[#eef4ff] text-[#2b7fff] transition-colors hover:bg-[#dfeaff]"
                      >
                        <LuPencilLine size={13} />
                      </Link>
                      <Link
                        href={`/admin/drivers/${d.id}`}
                        aria-label={`View ${d.name}`}
                        className="flex h-[26px] w-[26px] items-center justify-center rounded-[7px] bg-[#efefef] text-[#666] transition-colors hover:bg-[#e4e4e4]"
                      >
                        <FiEye size={13} />
                      </Link>
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;