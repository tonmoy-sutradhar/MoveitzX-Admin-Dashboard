// app/(main)/(dashboard)/(admin)/admin/schedules/page.tsx
"use client";

import React, { useState } from "react";
import { FiPlus, FiChevronDown } from "react-icons/fi";
import { LuPencilLine } from "react-icons/lu";

// ─── Types ───
type ScheduleStatus = "Active" | "Inactive";

interface Schedule {
  id: number;
  property: string;
  building: string;
  days: boolean[]; // Mon → Sun
  time: string;
  status: ScheduleStatus;
}

type FormState = Omit<Schedule, "id" | "status">;

interface Option {
  value: string;
  label: string;
}

// ─── Static options (replace with API data) ───
const DAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"];

const propertyOptions: Option[] = [
  { value: "Sunset Ridge Apts", label: "Sunset Ridge Apartments" },
  { value: "Oak Park Residences", label: "Oak Park Residences" },
  { value: "Maple Court", label: "Maple Court" },
  { value: "Lakeview Towers", label: "Lakeview Towers" },
];

const buildingOptions: Option[] = [
  { value: "All buildings", label: "All buildings" },
  { value: "Bldg A, B", label: "Bldg A, B" },
  { value: "Gorgis apartment", label: "Gorgis apartment" },
  { value: "Floor-based", label: "Floor-based" },
];

const timeOptions: Option[] = [
  { value: "7:00 – 10:00 PM", label: "7:00 PM – 10:00 PM" },
  { value: "6:30 – 9:30 PM", label: "6:30 PM – 9:30 PM" },
  { value: "8:00 – 11:00 PM", label: "8:00 PM – 11:00 PM" },
];

// ─── Static data (replace with API data) ───
const initialSchedules: Schedule[] = [
  { id: 1, property: "Sunset Ridge Apts", building: "All buildings", days: [true, false, true, false, true, false, false], time: "7:00 – 10:00 PM", status: "Active" },
  { id: 2, property: "Oak Park Residences", building: "Gorgis apartment", days: [false, true, false, true, false, true, false], time: "6:30 – 9:30 PM", status: "Active" },
  { id: 3, property: "Maple Court", building: "Floor-based", days: [true, false, true, false, true, false, false], time: "8:00 – 11:00 PM", status: "Inactive" },
  { id: 4, property: "Lakeview Towers", building: "Bldg A, B", days: [true, true, true, true, true, false, false], time: "7:00 – 10:00 PM", status: "Active" },
];

const emptyForm: FormState = {
  property: propertyOptions[0].value,
  building: buildingOptions[0].value,
  days: [true, false, true, false, true, false, false],
  time: timeOptions[0].value,
};

// ─── Styles ───
const gridCols =
  "grid grid-cols-[176px_127px_258px_135px_93px_1fr] items-center pl-[14px]";

const statusStyles: Record<ScheduleStatus, string> = {
  Active: "bg-[#dcfce7] text-[#16a34a]",
  Inactive: "bg-[#efefef] text-[#666]",
};

const labelClass = "block text-[11px] font-bold leading-[14px] text-[#666]";
const selectClass =
  "mt-[5px] block h-[35px] w-full cursor-pointer appearance-none rounded-[10px] border border-[#dcdcdc] bg-white px-[11px] pr-9 text-[13px] text-[#1a1a1a] outline-none transition focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20";

// ─── Day chip ───
interface DayChipProps {
  label: string;
  on: boolean;
  height: string;
  onClick?: () => void;
}

const DayChip = ({ label, on, height, onClick }: DayChipProps) => {
  const cls = `flex w-[30px] shrink-0 items-center justify-center rounded-[7px] border text-[12px] leading-none ${height} ${
    on
      ? "border-[#2b7fff] bg-[#2b7fff] font-bold text-white"
      : "border-[#dcdcdc] bg-white font-normal text-[#666]"
  }`;

  if (!onClick) return <span className={cls}>{label}</span>;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`${cls} cursor-pointer transition-colors ${on ? "hover:bg-[#1f6fee]" : "hover:bg-[#f4f4f4]"}`}
    >
      {label}
    </button>
  );
};

// ─── Select with custom chevron ───
interface SelectProps {
  id: string;
  label: string;
  value: string;
  options: Option[];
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
        className={selectClass}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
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
  const [schedules, setSchedules] = useState<Schedule[]>(initialSchedules);
  const [panelOpen, setPanelOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState("");

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setPanelOpen(true);
  };

  const openEdit = (s: Schedule) => {
    setEditingId(s.id);
    setForm({ property: s.property, building: s.building, days: [...s.days], time: s.time });
    setError("");
    setPanelOpen(true);
  };

  const closePanel = () => {
    setPanelOpen(false);
    setEditingId(null);
    setError("");
  };

  const toggleDay = (index: number) =>
    setForm((prev) => ({
      ...prev,
      days: prev.days.map((d, i) => (i === index ? !d : d)),
    }));

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.days.some(Boolean)) {
      setError("Select at least one pickup day.");
      return;
    }

    // TODO: call your API to create / update the schedule
    if (editingId === null) {
      setSchedules((prev) => [...prev, { id: Date.now(), status: "Active", ...form }]);
    } else {
      setSchedules((prev) => prev.map((s) => (s.id === editingId ? { ...s, ...form } : s)));
    }
    closePanel();
  };

  return (
    <div className="flex flex-col gap-[16px] p-[21px] font-sans">
      {/* ── Top bar ── */}
      {!panelOpen && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={openCreate}
            className="flex h-[32px] cursor-pointer items-center justify-center gap-[7px] rounded-[8px] border-none bg-[#2b7fff] px-[15px] text-[13px] font-bold text-white transition-colors hover:bg-[#1f6fee]"
          >
            <FiPlus size={14} />
            Create Schedule
          </button>
        </div>
      )}

      <div className="flex flex-col gap-[21px] lg:flex-row lg:items-start">
        {/* ── Table ── */}
        <div className="min-w-0 flex-1 overflow-hidden rounded-[14px] border border-[#dcdcdc] bg-white">
          <div className="overflow-x-auto">
            <div className="min-w-[880px]">
              {/* Head */}
              <div className={`${gridCols} h-[32px] bg-[#fafafa] text-[11px] font-bold text-[#666]`}>
                <span>Property</span>
                <span>Building / Floor</span>
                <span>Pickup days</span>
                <span>Time</span>
                <span>Status</span>
                <span>Actions</span>
              </div>

              {/* Body */}
              {schedules.map((s, i) => (
                <div
                  key={s.id}
                  className={`${gridCols} h-[52px] text-[13px] text-[#1a1a1a] ${
                    i !== schedules.length - 1 ? "border-b border-[#e5e5e5]" : ""
                  } ${editingId === s.id ? "bg-[#f7faff]" : ""}`}
                >
                  <span className="truncate pr-2">{s.property}</span>
                  <span className="truncate pr-2">{s.building}</span>

                  <span className="flex items-center gap-[7px]">
                    {DAY_LABELS.map((d, idx) => (
                      <DayChip key={idx} label={d} on={s.days[idx]} height="h-[27px]" />
                    ))}
                  </span>

                  <span>{s.time}</span>

                  <span>
                    <span
                      className={`inline-flex h-[19px] items-center rounded-full px-[9px] text-[11px] font-bold ${statusStyles[s.status]}`}
                    >
                      {s.status}
                    </span>
                  </span>

                  <span>
                    <button
                      type="button"
                      onClick={() => openEdit(s)}
                      aria-label={`Edit schedule for ${s.property}`}
                      className="flex h-[26px] w-[26px] cursor-pointer items-center justify-center rounded-[7px] border-none bg-[#eef4ff] text-[#2b7fff] transition-colors hover:bg-[#dfeaff]"
                    >
                      <LuPencilLine size={14} />
                    </button>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Create / Edit panel ── */}
        {panelOpen && (
          <form
            onSubmit={handleSave}
            className="w-full shrink-0 rounded-[16px] border border-[#dcdcdc] bg-white px-[16px] pb-[17px] pt-[18px] lg:w-[365px]"
          >
            <h2 className="m-0 text-[16px] font-bold leading-[20px] text-[#1a1a1a]">
              {editingId === null ? "Create schedule" : "Edit schedule"}
            </h2>

            <div className="mt-[9px] flex flex-col gap-[17px]">
              <Select
                id="property"
                label="Property"
                value={form.property}
                options={propertyOptions}
                onChange={(v) => setForm((p) => ({ ...p, property: v }))}
              />

              <Select
                id="building"
                label="Building / Floor"
                value={form.building}
                options={buildingOptions}
                onChange={(v) => setForm((p) => ({ ...p, building: v }))}
              />

              <div className="-mt-[1px]">
                <p className={`${labelClass} m-0 uppercase`}>Pickup days</p>
                <div className="mt-[5px] flex flex-wrap items-center gap-[7px]">
                  {DAY_LABELS.map((d, idx) => (
                    <DayChip
                      key={idx}
                      label={d}
                      on={form.days[idx]}
                      height="h-[28px]"
                      onClick={() => toggleDay(idx)}
                    />
                  ))}
                </div>
                {error && <p className="m-0 mt-2 text-[12px] text-red-500">{error}</p>}
              </div>

              <Select
                id="time"
                label="Pickup time"
                value={form.time}
                options={timeOptions}
                onChange={(v) => setForm((p) => ({ ...p, time: v }))}
              />
            </div>

            <div className="mt-[12px] flex justify-end gap-[10px]">
              <button
                type="button"
                onClick={closePanel}
                className="h-[31px] cursor-pointer rounded-[8px] border border-[#dcdcdc] bg-white px-[15px] text-[13px] font-bold text-[#1a1a1a] transition-colors hover:bg-[#f4f4f4]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-[30px] cursor-pointer rounded-[8px] border-none bg-[#2b7fff] px-[15px] text-[13px] font-bold text-white transition-colors hover:bg-[#1f6fee]"
              >
                Save Schedule
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Page;