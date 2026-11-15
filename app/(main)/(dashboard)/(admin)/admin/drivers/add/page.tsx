// app/(main)/(dashboard)/(admin)/admin/drivers/add/page.tsx
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { FiChevronDown } from "react-icons/fi";

// ─── Styles ───
const cardClass = "rounded-[14px] border border-[#dcdcdc] bg-white p-[15px] pb-[16px]";
const titleClass = "m-0 text-[15px] font-bold leading-[18px] text-[#1a1a1a]";
const labelClass = "block text-[10px] font-bold leading-[12px] text-[#666]";
const fieldClass =
  "mt-[5px] block h-8 w-full rounded-[10px] border border-[#dcdcdc] bg-white px-[10px] text-[12px] text-[#1a1a1a] outline-none transition placeholder:text-[#999] focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20";

// ─── Static options (replace with API data) ───
const properties = ["Sunset Ridge Apartments", "Oak Park Residences", "Maple Court", "Lakeview Towers"];
const buildings = ["Building A", "Building B", "Building C"];

// ─── Select with custom chevron ───
interface SelectProps {
  id: string;
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}

const Select = ({ id, label, value, options, onChange }: SelectProps) => (
  <div>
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
        size={13}
        className="pointer-events-none absolute right-[13px] top-1/2 -translate-y-1/2 text-[#666]"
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

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    try {
      // TODO: your API call to create the driver
      console.log({ fullName, phone, email, password, property, building });
      router.push("/admin/drivers");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="px-[20px] pb-[20px] pt-[18px] font-sans">
      <div className="grid grid-cols-1 gap-[19px] lg:grid-cols-2">
        {/* ── Driver details ── */}
        <div className={cardClass}>
          <h2 className={titleClass}>Driver details</h2>

          <div className="mt-[8px] grid grid-cols-1 gap-x-[13px] gap-y-[10px] sm:grid-cols-2">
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

          <div className="mt-[8px] flex flex-col gap-[10px]">
            <Select id="property" label="Property" value={property} options={properties} onChange={setProperty} />
            <Select id="building" label="Building" value={building} options={buildings} onChange={setBuilding} />
          </div>
        </div>
      </div>

      {/* ── Actions (design-e nai, kintu save korar jonno dorkar) ── */}
      <div className="mt-[19px] flex justify-end gap-[10px]">
        <button
          type="button"
          onClick={() => router.push("/admin/drivers")}
          className="h-[33px] cursor-pointer rounded-[8px] border border-[#dcdcdc] bg-white px-[15px] text-[12px] font-bold text-[#1a1a1a] transition-colors hover:bg-[#f4f4f4]"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="h-[33px] cursor-pointer rounded-[8px] border-none bg-[#2b7fff] px-[16px] text-[12px] font-bold text-white transition-colors hover:bg-[#1f6fee] disabled:opacity-70"
        >
          {loading ? "Saving..." : "Save Driver"}
        </button>
      </div>
    </form>
  );
};

export default Page;