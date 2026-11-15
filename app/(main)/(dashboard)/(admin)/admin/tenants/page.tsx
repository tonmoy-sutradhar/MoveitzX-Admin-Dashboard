// app/(main)/(dashboard)/(admin)/admin/tenants/page.tsx
"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { FiSearch, FiPlus, FiEye } from "react-icons/fi";
import { LuPencilLine } from "react-icons/lu";

// ─── Types ───
type TenantStatus = "Active" | "Inactive";
type Filter = "All" | TenantStatus;

interface Tenant {
  id: number;
  name: string;
  email: string;
  property: string;
  buildingFloor: string;
  unit: string;
  status: TenantStatus;
}

// ─── Static data (replace with API data) ───
const initialTenants: Tenant[] = [
  { id: 1, name: "Maria Lopez", email: "maria.lopez@mail.com", property: "Sunset Ridge Apts", buildingFloor: "Bldg A • F3", unit: "304", status: "Active" },
  { id: 2, name: "James Carter", email: "j.carter@mail.com", property: "Sunset Ridge Apts", buildingFloor: "Bldg B • F1", unit: "112", status: "Active" },
  { id: 3, name: "Priya Nair", email: "priya.n@mail.com", property: "Oak Park Residences", buildingFloor: "Bldg A • F5", unit: "509", status: "Active" },
  { id: 4, name: "Tom Becker", email: "tom.b@mail.com", property: "Maple Court", buildingFloor: "Bldg C • F2", unit: "210", status: "Inactive" },
  { id: 5, name: "Aisha Khan", email: "aisha.k@mail.com", property: "Sunset Ridge Apts", buildingFloor: "Bldg A • F2", unit: "204", status: "Active" },
  { id: 6, name: "Luis Romero", email: "luis.r@mail.com", property: "Lakeview Towers", buildingFloor: "Bldg A • F7", unit: "715", status: "Active" },
];

const filters: Filter[] = ["All", "Active", "Inactive"];

// ─── Styles ───
const gridCols =
  "grid grid-cols-[190fr_226fr_208fr_145fr_83fr_118fr_92fr_362fr] items-center pl-[15px]";

const statusStyles: Record<TenantStatus, string> = {
  Active: "bg-[#dcfce7] text-[#16a34a]",
  Inactive: "bg-[#efefef] text-[#666]",
};

const Page = () => {
  const [tenants, setTenants] = useState<Tenant[]>(initialTenants);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tenants.filter((t) => {
      const matchesFilter = filter === "All" || t.status === filter;
      const matchesQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.property.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [tenants, query, filter]);

  const toggleAccount = (id: number) => {
    // TODO: call your API to enable/disable the account
    setTenants((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: t.status === "Active" ? "Inactive" : "Active" }
          : t
      )
    );
  };

  return (
    <div className="flex flex-col gap-[23px] p-[24px] font-sans">
      {/* ── Top bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-[11px]">
          <div className="relative w-full max-w-[323px] sm:w-[323px]">
            <FiSearch
              size={14}
              className="pointer-events-none absolute left-[14px] top-1/2 -translate-y-1/2 text-[#666]"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tenants"
              className="h-[34px] w-full rounded-[10px] border border-[#dcdcdc] bg-white pl-[35px] pr-3 text-[13px] text-[#1a1a1a] outline-none transition placeholder:text-[#777] focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20"
            />
          </div>

          <div className="flex items-center gap-[7px]">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`h-[30px] cursor-pointer rounded-full border px-[15px] text-[13px] font-bold transition-colors ${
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
          href="/admin/tenants/add"
          className="flex h-[32px] w-[123px] cursor-pointer items-center justify-center gap-[7px] rounded-[8px] bg-[#2b7fff] text-[13px] font-bold text-white no-underline transition-colors hover:bg-[#1f6fee]"
        >
          <FiPlus size={14} />
          Add Tenant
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
              <span>Property</span>
              <span>Building / Floor</span>
              <span>Unit</span>
              <span>Status</span>
              <span>Account</span>
              <span>Actions</span>
            </div>

            {/* Body */}
            {visible.length === 0 ? (
              <div className="flex h-[120px] items-center justify-center text-[13px] text-[#888]">
                No tenants found.
              </div>
            ) : (
              visible.map((t, i) => {
                const active = t.status === "Active";
                return (
                  <div
                    key={t.id}
                    className={`${gridCols} h-[53px] text-[13px] text-[#1a1a1a] ${
                      i !== visible.length - 1 ? "border-b border-[#e5e5e5]" : ""
                    }`}
                  >
                    <span className="truncate pr-2">{t.name}</span>
                    <span className="truncate pr-2">{t.email}</span>
                    <span className="truncate pr-2">{t.property}</span>
                    <span className="truncate pr-2">{t.buildingFloor}</span>
                    <span>{t.unit}</span>

                    <span>
                      <span
                        className={`inline-flex h-[19px] items-center rounded-full px-[9px] text-[11px] font-bold ${statusStyles[t.status]}`}
                      >
                        {t.status}
                      </span>
                    </span>

                    {/* Account toggle */}
                    <span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={active}
                        aria-label={`Toggle account for ${t.name}`}
                        onClick={() => toggleAccount(t.id)}
                        className={`relative h-[26px] w-[44px] cursor-pointer rounded-full border-none transition-colors ${
                          active ? "bg-[#2b7fff]" : "bg-[#d4d4d4]"
                        }`}
                      >
                        <span
                          className={`absolute top-[2px] h-[22px] w-[22px] rounded-full bg-white shadow transition-all ${
                            active ? "left-[20px]" : "left-[2px]"
                          }`}
                        />
                      </button>
                    </span>

                    {/* Actions */}
                    <span className="flex items-center gap-[6px]">
                      <Link
                        href={`/admin/tenants/${t.id}/edit`}
                        aria-label={`Edit ${t.name}`}
                        className="flex h-[27px] w-[27px] items-center justify-center rounded-[7px] bg-[#eef4ff] text-[#2b7fff] transition-colors hover:bg-[#dfeaff]"
                      >
                        <LuPencilLine size={14} />
                      </Link>
                      <Link
                        href={`/admin/tenants/${t.id}`}
                        aria-label={`View ${t.name}`}
                        className="flex h-[27px] w-[27px] items-center justify-center rounded-[7px] bg-[#efefef] text-[#666] transition-colors hover:bg-[#e4e4e4]"
                      >
                        <FiEye size={14} />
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