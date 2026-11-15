// app/(main)/(dashboard)/(admin)/admin/tenants/add/page.tsx
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { FiChevronDown } from "react-icons/fi";

// ─── Styles ───
const cardClass = "rounded-[14px] border border-[#dcdcdc] bg-white px-[18px] pb-[18px] pt-[17px]";
const titleClass = "m-0 text-[17px] font-bold leading-[20px] text-[#1a1a1a]";
const labelClass = "block text-[11px] font-bold leading-[14px] text-[#666]";
const fieldClass =
  "mt-[5px] block h-9 w-full rounded-[10px] border border-[#dcdcdc] bg-white px-[11px] text-[13px] text-[#1a1a1a] outline-none transition placeholder:text-[#999] focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20";

// ─── Static options (replace with API data) ───
const properties = ["Sunset Ridge Apartments", "Oak Park Residences", "Maple Court", "Lakeview Towers"];
const buildings = ["Building A", "Building B", "Building C"];
const floors = ["1", "2", "3", "4", "5", "6", "7"];
const units = ["304", "112", "509", "210", "204", "715"];

// ─── Select with custom chevron ───
interface SelectProps {
  id: string;
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  className?: string;
}

const Select = ({ id, label, value, options, onChange, className = "" }: SelectProps) => (
  <div className={className}>
    <label htmlFor={id} className={labelClass}>
      {label}
    </label>
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        className={`${fieldClass} cursor-pointer appearance-none pr-9`}
      >
        <option value="" disabled>
          Select {label.toLowerCase()}
        </option>
        {options.map((o) => (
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
  </div>
);

const Page = () => {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [property, setProperty] = useState("");
  const [building, setBuilding] = useState("");
  const [floor, setFloor] = useState("");
  const [unit, setUnit] = useState("");

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    try {
      // TODO: your API call to create the tenant
      console.log({ fullName, phone, email, password, property, building, floor, unit });
      router.push("/admin/tenants");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-[20px] font-sans">
      <div className="grid grid-cols-1 items-start gap-[21px] lg:grid-cols-2">
        {/* ── Tenant details ── */}
        <div className={cardClass}>
          <h2 className={titleClass}>Tenant details</h2>

          <div className="mt-[7px] grid grid-cols-1 gap-x-[14px] gap-y-[11px] sm:grid-cols-2">
            <div>
              <label htmlFor="fullName" className={labelClass}>Full name</label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className={fieldClass}
              />
            </div>

            <div>
              <label htmlFor="phone" className={labelClass}>Phone</label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className={fieldClass}
              />
            </div>

            <div>
              <label htmlFor="email" className={labelClass}>Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={fieldClass}
              />
            </div>

            <div>
              <label htmlFor="password" className={labelClass}>Temporary password</label>
              <input
                id="password"
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className={fieldClass}
              />
            </div>
          </div>
        </div>

        {/* ── Assignment ── */}
        <div className={cardClass}>
          <h2 className={titleClass}>Assignment</h2>

          <div className="mt-[7px] flex flex-col gap-[11px]">
            <Select id="property" label="Property" value={property} options={properties} onChange={setProperty} />
            <Select id="building" label="Building" value={building} options={buildings} onChange={setBuilding} />
            <Select id="floor" label="Floor" value={floor} options={floors} onChange={setFloor} />
            <Select id="unit" label="Unit" value={unit} options={units} onChange={setUnit} />
          </div>
        </div>
      </div>

      {/* ── Actions ── */}
      <div className="mt-[21px] flex justify-end gap-[10px] lg:pr-0">
        <button
          type="button"
          onClick={() => router.push("/admin/tenants")}
          className="h-[33px] cursor-pointer rounded-[8px] border border-[#dcdcdc] bg-white px-[15px] text-[13px] font-bold text-[#1a1a1a] transition-colors hover:bg-[#f4f4f4]"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="h-[31px] cursor-pointer rounded-[8px] border-none bg-[#2b7fff] px-[16px] text-[13px] font-bold text-white transition-colors hover:bg-[#1f6fee] disabled:opacity-70"
        >
          {loading ? "Saving..." : "Save Tenant"}
        </button>
      </div>
    </form>
  );
};

export default Page;