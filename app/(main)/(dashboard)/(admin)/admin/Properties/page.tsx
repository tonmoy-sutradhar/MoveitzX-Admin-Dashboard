// app/(main)/(dashboard)/(admin)/admin/properties/page.tsx
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiSearch,
  FiPlus,
  FiChevronLeft,
  FiChevronRight,
  FiChevronDown,
  FiX,
} from "react-icons/fi";
import { LuBuilding2 } from "react-icons/lu";

// ─── Types ───
type PropertyStatus = "Active" | "Inactive";

interface Property {
  id: number;
  name: string;
  address: string;
  buildings: number;
  units: number;
  drivers: number;
  status: PropertyStatus;
}

// ─── Static data (replace with API data) ───
const baseRows: Omit<Property, "id">[] = [
  { name: "Sunset Ridge Apartments", address: "123 Main St, Austin, TX 78701", buildings: 5, units: 120, drivers: 120, status: "Active" },
  { name: "Torider tolex Apprtments", address: "Dhaka, Bangladesh", buildings: 5, units: 120, drivers: 120, status: "Active" },
  ...Array.from({ length: 6 }, () => ({
    name: "Sunset Ridge Apartments",
    address: "Building A - Floor 1",
    buildings: 5,
    units: 120,
    drivers: 120,
    status: "Active" as PropertyStatus,
  })),
  ...Array.from({ length: 3 }, () => ({
    name: "Sunset Ridge Apartments",
    address: "Building A - Floor 1",
    buildings: 5,
    units: 120,
    drivers: 120,
    status: "Inactive" as PropertyStatus,
  })),
  // extra rows, pagination dekhar jonno (API data ashle eta delete korben)
  ...Array.from({ length: 14 }, (_, i) => ({
    name: "Sunset Ridge Apartments",
    address: "Building A - Floor 1",
    buildings: 5,
    units: 120,
    drivers: 120,
    status: (i % 3 === 0 ? "Inactive" : "Active") as PropertyStatus,
  })),
];

const initialProperties: Property[] = baseRows.map((row, i) => ({ id: i + 1, ...row }));

const statusOptions: PropertyStatus[] = ["Active", "Inactive"];

const PAGE_SIZE = 11;

// ─── Styles ───
const gridCols = "grid grid-cols-[405fr_290fr_162fr_154fr_172fr_153fr] items-center pl-[13px]";

const statusStyles: Record<PropertyStatus, string> = {
  Active: "border-[#22c55e] text-[#16a34a]",
  Inactive: "border-[#888] text-[#777]",
};

// ─── Pagination helper: [1, "...", 4, 5, 6, "...", 10] ───
const getPages = (current: number, total: number): (number | "...")[] => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, "...", total];
  if (current >= total - 3) return [1, "...", total - 4, total - 3, total - 2, total - 1, total];
  return [1, "...", current - 1, current, current + 1, "...", total];
};

// ─── Add property modal ───
const inputClass =
  "h-10 w-full rounded-[12px] border bg-white px-3 text-[14px] text-[#1a1a1a] outline-none transition placeholder:text-[#999] focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20";

interface AddPropertyModalProps {
  onClose: () => void;
  onSubmit: (data: { name: string; address: string }) => void;
}

const AddPropertyModal = ({ onClose, onSubmit }: AddPropertyModalProps) => {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState<{ name?: string; address?: string }>({});

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedAddress = address.trim();
    const nextErrors: typeof errors = {};
    if (!trimmedName) nextErrors.name = "Property name is required";
    if (!trimmedAddress) nextErrors.address = "Address is required";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    onSubmit({ name: trimmedName, address: trimmedAddress });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-property-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] rounded-[16px] bg-white shadow-[0_20px_50px_rgba(0,0,0,0.2)]"
      >
        <div className="flex items-center justify-between border-b border-[#dcdcdc] px-5 py-4">
          <h2 id="add-property-title" className="m-0 text-[16px] font-bold text-[#1a1a1a]">
            Add Property
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border-none bg-transparent text-[#666] transition-colors hover:bg-[#f4f4f4]"
          >
            <FiX size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 px-5 py-5">
          <label className="flex flex-col gap-[6px]">
            <span className="text-[13px] font-medium text-[#444]">Property Name</span>
            <input
              type="text"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sunset Ridge Apartments"
              className={`${inputClass} ${errors.name ? "border-[#ef4444]" : "border-[#dcdcdc]"}`}
            />
            {errors.name && <span className="text-[12px] text-[#ef4444]">{errors.name}</span>}
          </label>

          <label className="flex flex-col gap-[6px]">
            <span className="text-[13px] font-medium text-[#444]">Address</span>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. 123 Main St, Austin, TX 78701"
              className={`${inputClass} ${errors.address ? "border-[#ef4444]" : "border-[#dcdcdc]"}`}
            />
            {errors.address && (
              <span className="text-[12px] text-[#ef4444]">{errors.address}</span>
            )}
          </label>

          <div className="mt-1 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 cursor-pointer rounded-[12px] border border-[#dcdcdc] bg-white px-4 text-[14px] font-medium text-[#444] transition-colors hover:bg-[#f4f4f4]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 cursor-pointer rounded-[12px] border-none bg-[#2b7fff] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#1f6fee]"
            >
              Create Property
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Page = () => {
  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return properties;
    return properties.filter(
      (p) => p.name.toLowerCase().includes(q) || p.address.toLowerCase().includes(q)
    );
  }, [properties, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);
  const pages = getPages(currentPage, totalPages);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    setPage(1);
  };

  const closeAdd = useCallback(() => setAddOpen(false), []);

  const handleCreate = ({ name, address }: { name: string; address: string }) => {
    // TODO: replace with API call
    setProperties((prev) => [
      {
        id: Math.max(0, ...prev.map((p) => p.id)) + 1,
        name,
        address,
        buildings: 0,
        units: 0,
        drivers: 0,
        status: "Active",
      },
      ...prev,
    ]);
    setQuery("");
    setPage(1);
    setAddOpen(false);
  };

  const handleStatusChange = (id: number, status: PropertyStatus) => {
    // TODO: replace with API call
    setProperties((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  };

  return (
    <div className="flex flex-col gap-[20px] p-[20px] font-sans">
      {/* ── Top bar: search + add ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-[332px]">
          <FiSearch
            size={16}
            className="pointer-events-none absolute left-[14px] top-1/2 -translate-y-1/2 text-[#666]"
          />
          <input
            type="text"
            value={query}
            onChange={handleSearch}
            placeholder="Search properties..."
            className="h-10 w-full rounded-[14px] border border-[#dcdcdc] bg-white pl-[38px] pr-3 text-[14px] text-[#1a1a1a] outline-none transition placeholder:text-[#777] focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20"
          />
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="flex h-10 w-[141px] cursor-pointer items-center justify-center gap-2 rounded-[12px] border-none bg-[#2b7fff] text-[14px] font-medium text-white transition-colors hover:bg-[#1f6fee]"
        >
          <FiPlus size={16} />
          Add Property
        </button>
      </div>

      {/* ── Table card ── */}
      <div className="overflow-hidden rounded-[14px] border border-[#dcdcdc] bg-[#fafafa]">
        <div className="overflow-x-auto">
          <div className="min-w-[900px]">
            {/* Head */}
            <div
              className={`${gridCols} h-10 border-b border-[#dcdcdc] text-[13px] font-bold uppercase text-[#666]`}
            >
              <span>Property</span>
              <span>Address</span>
              <span className="text-center">Buildings</span>
              <span className="text-center">Units</span>
              <span className="text-center">Drivers</span>
              <span className="pl-[27px] text-center">Status</span>
            </div>

            {/* Body */}
            <div className="pt-[6px]">
              {visible.length === 0 ? (
                <div className="flex h-[120px] items-center justify-center text-[13px] text-[#888]">
                  No properties found.
                </div>
              ) : (
                visible.map((p, i) => (
                  <div
                    key={p.id}
                    className={`${gridCols} h-10 text-[12px] text-[#1a1a1a] ${
                      i !== visible.length - 1 ? "border-b border-[#dcdcdc]" : ""
                    }`}
                  >
                    <span className="flex items-center gap-[9px]">
                      <span className="flex h-[33px] w-[33px] shrink-0 items-center justify-center rounded-[8px] bg-[#e3f0ff] text-[#2b7fff]">
                        <LuBuilding2 size={16} />
                      </span>
                      <span className="truncate">{p.name}</span>
                    </span>
                    <span className="truncate pr-2">{p.address}</span>
                    <span className="text-center">{p.buildings}</span>
                    <span className="text-center">{p.units}</span>
                    <span className="text-center">{p.drivers}</span>
                    <span className="flex justify-center pl-[27px]">
                      <span className="relative">
                        <select
                          value={p.status}
                          onChange={(e) =>
                            handleStatusChange(p.id, e.target.value as PropertyStatus)
                          }
                          aria-label={`Change status for ${p.name}`}
                          className={`h-[22px] w-[74px] cursor-pointer appearance-none rounded-[8px] border bg-white pl-[10px] pr-[18px] text-[10px] leading-none outline-none focus:ring-2 focus:ring-[#2b7fff]/20 ${statusStyles[p.status]}`}
                        >
                          {statusOptions.map((s) => (
                            <option key={s} value={s} className="text-[#1a1a1a]">
                              {s}
                            </option>
                          ))}
                        </select>
                        <FiChevronDown
                          size={10}
                          className={`pointer-events-none absolute right-[6px] top-1/2 -translate-y-1/2 ${statusStyles[p.status]}`}
                        />
                      </span>
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* ── Pagination ── */}
            <div className="mt-[6px] flex flex-wrap items-center justify-between gap-3 border-t border-[#dcdcdc] px-[13px] py-[12px]">
              <p className="m-0 text-[12px] text-[#666]">
                {filtered.length === 0
                  ? "Showing 0 of 0"
                  : `Showing ${start + 1}–${Math.min(start + PAGE_SIZE, filtered.length)} of ${filtered.length}`}
              </p>

              <div className="flex items-center gap-[6px]">
                <button
                  type="button"
                  onClick={() => setPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#dcdcdc] bg-white text-[#666] transition-colors hover:bg-[#f4f4f4] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FiChevronLeft size={16} />
                </button>

                {pages.map((p, i) =>
                  p === "..." ? (
                    <span key={`dots-${i}`} className="w-6 text-center text-[13px] text-[#888]">
                      …
                    </span>
                  ) : (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPage(p)}
                      aria-current={p === currentPage ? "page" : undefined}
                      className={`flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-[8px] border px-2 text-[13px] transition-colors ${
                        p === currentPage
                          ? "border-[#2b7fff] bg-[#2b7fff] font-bold text-white"
                          : "border-[#dcdcdc] bg-white text-[#666] hover:bg-[#f4f4f4]"
                      }`}
                    >
                      {p}
                    </button>
                  )
                )}

                <button
                  type="button"
                  onClick={() => setPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  aria-label="Next page"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#dcdcdc] bg-white text-[#666] transition-colors hover:bg-[#f4f4f4] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FiChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {addOpen && <AddPropertyModal onClose={closeAdd} onSubmit={handleCreate} />}
    </div>
  );
};

export default Page;