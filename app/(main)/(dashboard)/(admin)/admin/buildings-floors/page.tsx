// app/(main)/(dashboard)/(admin)/admin/buildings-floors/page.tsx
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { FiChevronDown, FiChevronRight, FiPlus, FiSearch, FiX } from "react-icons/fi";
import { LuBuilding, LuBuilding2, LuLayers } from "react-icons/lu";

// ─── Types ───
interface Floor {
  id: string;
  name: string;
  units: string[];
}
interface Building {
  id: string;
  name: string;
  floors: Floor[];
}
interface Property {
  id: string;
  name: string;
  buildings: Building[];
}

type ModalState =
  | { kind: "building"; pid: string }
  | { kind: "floor"; pid: string; bid: string }
  | { kind: "unit"; pid: string; bid: string; fid: string }
  | null;

// ─── Static data (replace with API data) ───
const makeUnits = (floorNo: number, count: number) =>
  Array.from({ length: count }, (_, i) => `${floorNo}${String(i + 1).padStart(2, "0")}`);

const makeFloors = (prefix: string, count: number, firstFloorUnits = 32): Floor[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `${prefix}-f${i + 1}`,
    name: `Floor ${i + 1}`,
    units: makeUnits(i + 1, i === 0 ? firstFloorUnits : 32),
  }));

const makeBuildings = (pid: string, names: string[]): Building[] =>
  names.map((name, i) => ({
    id: `${pid}-b${i}`,
    name,
    floors: makeFloors(`${pid}-b${i}`, 3),
  }));

const initialData: Property[] = [
  {
    id: "p1",
    name: "Sunset Ridge Apartments",
    buildings: [
      { id: "p1-a", name: "Building A", floors: makeFloors("p1-a", 3, 2) },
      { id: "p1-b", name: "Building B", floors: makeFloors("p1-b", 3) },
      { id: "p1-c", name: "Building C", floors: makeFloors("p1-c", 3) },
    ],
  },
  { id: "p2", name: "Harbor View Complex", buildings: makeBuildings("p2", ["Building A", "Building B"]) },
  { id: "p3", name: "Pine Valley Residences", buildings: makeBuildings("p3", ["Building A", "Building B"]) },
];

// ─── Helpers ───
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const countLabel = (n: number, word: string, expanded: boolean) =>
  expanded ? `${n} ${word[0].toUpperCase()}${word.slice(1)}` : `${n} ${word}s`;

const floorNumber = (name: string) => name.match(/\d+/)?.[0] ?? "";

// ─── Styles ───
const addBtnClass =
  "flex h-[41px] cursor-pointer items-center justify-center gap-[8px] rounded-[10px] border-none bg-[#2b7fff] px-[19px] text-[14px] text-white transition-colors hover:bg-[#1f6fee]";

const indent = ["pl-[14px]", "pl-[49px]", "pl-[76px]"];

// ─── Row ───
interface RowProps {
  level: 0 | 1 | 2;
  height: string;
  icon: React.ReactNode;
  name: string;
  bold?: boolean;
  count: string;
  chevron?: "down" | "right" | null;
  onToggle?: () => void;
  addLabel?: string;
  onAdd?: () => void;
}

const Row = ({ level, height, icon, name, bold, count, chevron, onToggle, addLabel, onAdd }: RowProps) => (
  <div
    onClick={onToggle}
    className={`flex items-center justify-between pr-[14px] ${indent[level]} ${height} ${
      onToggle ? "cursor-pointer hover:bg-[#f4f4f4]" : ""
    }`}
  >
    <div className="flex items-center">
      {chevron !== undefined && (
        <span className="flex w-[14px] shrink-0 items-center justify-center text-[#555]">
          {chevron === "down" && <FiChevronDown size={15} />}
          {chevron === "right" && <FiChevronRight size={15} />}
        </span>
      )}
      <span className={chevron !== undefined ? "ml-[11px]" : ""}>{icon}</span>
      <span
        className={`ml-[9px] text-[13px] text-[#1a1a1a] ${bold ? "font-bold" : "font-normal"}`}
      >
        {name}
      </span>
    </div>

    <div className="flex items-center gap-[7px]">
      <span className="text-[12px] text-[#1a1a1a]">{count}</span>
      {addLabel && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAdd?.();
          }}
          className={addBtnClass}
        >
          <FiPlus size={16} />
          {addLabel}
        </button>
      )}
    </div>
  </div>
);

// ─── Modal ───
interface AddModalProps {
  title: string;
  context: string;
  label: string;
  placeholder: string;
  defaultValue: string;
  submitLabel: string;
  onClose: () => void;
  onSubmit: (value: string) => string | void; // return error message to block
}

const AddModal = ({
  title,
  context,
  label,
  placeholder,
  defaultValue,
  submitLabel,
  onClose,
  onSubmit,
}: AddModalProps) => {
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setError(`${label} is required.`);
      return;
    }
    const result = onSubmit(trimmed);
    if (result) setError(result);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4 font-sans"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[400px] rounded-[16px] border border-[#dcdcdc] bg-white px-[20px] pb-[20px] pt-[18px] shadow-[0_20px_60px_rgba(0,0,0,0.15)]"
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="m-0 text-[17px] font-bold leading-[22px] text-[#1a1a1a]">{title}</h3>
            <p className="m-0 mt-[2px] text-[12px] leading-[16px] text-[#777]">{context}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-[8px] border-none bg-[#f1f1f1] text-[#666] transition-colors hover:bg-[#e6e6e6]"
          >
            <FiX size={15} />
          </button>
        </div>

        <label htmlFor="modal-input" className="mt-[16px] block text-[11px] font-bold leading-[14px] text-[#666]">
          {label}
        </label>
        <input
          id="modal-input"
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError("");
          }}
          placeholder={placeholder}
          className="mt-[5px] block h-[38px] w-full rounded-[10px] border border-[#dcdcdc] bg-white px-[12px] text-[13px] text-[#1a1a1a] outline-none transition placeholder:text-[#999] focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20"
        />
        {error && <p className="m-0 mt-[6px] text-[12px] text-red-500">{error}</p>}

        <div className="mt-[18px] flex justify-end gap-[10px]">
          <button
            type="button"
            onClick={onClose}
            className="h-[34px] cursor-pointer rounded-[8px] border border-[#dcdcdc] bg-white px-[16px] text-[13px] font-bold text-[#1a1a1a] transition-colors hover:bg-[#f4f4f4]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-[34px] cursor-pointer rounded-[8px] border-none bg-[#2b7fff] px-[16px] text-[13px] font-bold text-white transition-colors hover:bg-[#1f6fee]"
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
};

const Page = () => {
  const [data, setData] = useState<Property[]>(initialData);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [modal, setModal] = useState<ModalState>(null);

  const q = query.trim().toLowerCase();
  const searching = q.length > 0;

  // ─── Search filter ───
  const tree = useMemo<Property[]>(() => {
    if (!searching) return data;
    return data.flatMap((p) => {
      if (p.name.toLowerCase().includes(q)) return [p];
      const buildings = p.buildings.flatMap((b) => {
        if (b.name.toLowerCase().includes(q)) return [b];
        const floors = b.floors.filter((f) => f.name.toLowerCase().includes(q));
        return floors.length ? [{ ...b, floors }] : [];
      });
      return buildings.length ? [{ ...p, buildings }] : [];
    });
  }, [data, q, searching]);

  const isOpen = (id: string, forceWhenSearching = true) =>
    (searching && forceWhenSearching) || open.has(id);

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const expand = (...ids: string[]) =>
    setOpen((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.add(id));
      return next;
    });

  // ─── Modal config ───
  const modalProps = (): Omit<AddModalProps, "onClose"> | null => {
    if (!modal) return null;
    const property = data.find((p) => p.id === modal.pid);
    if (!property) return null;

    if (modal.kind === "building") {
      return {
        title: "Add Building",
        context: property.name,
        label: "Building name",
        placeholder: "e.g. Building D",
        defaultValue: `Building ${String.fromCharCode(65 + property.buildings.length)}`,
        submitLabel: "Add Building",
        onSubmit: (name) => {
          // TODO: call your API to create the building
          if (property.buildings.some((b) => b.name.toLowerCase() === name.toLowerCase()))
            return "This building already exists.";
          const id = uid();
          setData((prev) =>
            prev.map((p) =>
              p.id === property.id
                ? { ...p, buildings: [...p.buildings, { id, name, floors: [] }] }
                : p
            )
          );
          expand(property.id);
          setModal(null);
        },
      };
    }

    const building = property.buildings.find((b) => b.id === modal.bid);
    if (!building) return null;

    if (modal.kind === "floor") {
      return {
        title: "Add Floor",
        context: `${property.name} • ${building.name}`,
        label: "Floor name",
        placeholder: "e.g. Floor 4",
        defaultValue: `Floor ${building.floors.length + 1}`,
        submitLabel: "Add Floor",
        onSubmit: (name) => {
          // TODO: call your API to create the floor
          if (building.floors.some((f) => f.name.toLowerCase() === name.toLowerCase()))
            return "This floor already exists.";
          const id = uid();
          setData((prev) =>
            prev.map((p) =>
              p.id !== property.id
                ? p
                : {
                    ...p,
                    buildings: p.buildings.map((b) =>
                      b.id === building.id
                        ? { ...b, floors: [...b.floors, { id, name, units: [] }] }
                        : b
                    ),
                  }
            )
          );
          expand(property.id, building.id);
          setModal(null);
        },
      };
    }

    const floor = building.floors.find((f) => f.id === modal.fid);
    if (!floor) return null;

    return {
      title: "Add Unit",
      context: `${property.name} • ${building.name} • ${floor.name}`,
      label: "Unit number",
      placeholder: `e.g. ${floorNumber(floor.name)}${String(floor.units.length + 1).padStart(2, "0")}`,
      defaultValue: "",
      submitLabel: "Add Unit",
      onSubmit: (unit) => {
        // TODO: call your API to create the unit
        if (floor.units.some((u) => u.toLowerCase() === unit.toLowerCase()))
          return "This unit already exists.";
        setData((prev) =>
          prev.map((p) =>
            p.id !== property.id
              ? p
              : {
                  ...p,
                  buildings: p.buildings.map((b) =>
                    b.id !== building.id
                      ? b
                      : {
                          ...b,
                          floors: b.floors.map((f) =>
                            f.id === floor.id ? { ...f, units: [...f.units, unit] } : f
                          ),
                        }
                  ),
                }
          )
        );
        expand(property.id, building.id, floor.id);
        setModal(null);
      },
    };
  };

  const activeModal = modalProps();

  // ─── Flat row list (keeps the divider lines simple) ───
  const rows: React.ReactNode[] = [];

  tree.forEach((p) => {
    const pOpen = isOpen(p.id);

    rows.push(
      <Row
        key={p.id}
        level={0}
        height={pOpen ? "h-[69px]" : "h-[62px]"}
        icon={
          <span className="flex h-[34px] w-[34px] items-center justify-center rounded-[9px] bg-[#e3f0ff] text-[#2b7fff]">
            <LuBuilding2 size={17} />
          </span>
        }
        name={p.name}
        bold
        count={`${p.buildings.length} buildings`}
        chevron={pOpen ? "down" : "right"}
        onToggle={() => toggle(p.id)}
        addLabel={pOpen ? "Add Building" : undefined}
        onAdd={() => setModal({ kind: "building", pid: p.id })}
      />
    );

    if (!pOpen) return;

    p.buildings.forEach((b) => {
      const bOpen = isOpen(b.id);

      rows.push(
        <Row
          key={b.id}
          level={1}
          height={bOpen ? "h-[69px]" : "h-[55px]"}
          icon={
            <span className="flex h-[27px] w-[27px] items-center justify-center rounded-[8px] bg-[#e1f7e7] text-[#22c55e]">
              <LuBuilding size={14} />
            </span>
          }
          name={b.name}
          count={countLabel(b.floors.length, "floor", bOpen)}
          chevron={bOpen ? "down" : "right"}
          onToggle={() => toggle(b.id)}
          addLabel={bOpen ? "Add Floor" : undefined}
          onAdd={() => setModal({ kind: "floor", pid: p.id, bid: b.id })}
        />
      );

      if (!bOpen) return;

      b.floors.forEach((f) => {
        const fOpen = isOpen(f.id, false);

        rows.push(
          <Row
            key={f.id}
            level={2}
            height={fOpen ? "h-[69px]" : "h-[55px]"}
            icon={
              <span className="flex h-[27px] w-[27px] items-center justify-center rounded-[8px] bg-[#fdf0e0] text-[#f59e0b]">
                <LuLayers size={14} />
              </span>
            }
            name={f.name}
            count={countLabel(f.units.length, "unit", fOpen)}
            chevron={fOpen ? "down" : "right"}
            onToggle={() => toggle(f.id)}
            addLabel={fOpen ? "Add Unit" : undefined}
            onAdd={() => setModal({ kind: "unit", pid: p.id, bid: b.id, fid: f.id })}
          />
        );

        if (!fOpen) return;

        if (f.units.length === 0) {
          rows.push(
            <div
              key={`${f.id}-empty`}
              className="flex h-[44px] items-center pl-[165px] text-[12px] text-[#888]"
            >
              No units yet.
            </div>
          );
          return;
        }

        f.units.forEach((u) => {
          rows.push(
            <div
              key={`${f.id}-${u}`}
              className="flex h-[44px] items-center justify-between pl-[165px] pr-[14px] hover:bg-[#f4f4f4]"
            >
              <span className="text-[13px] text-[#1a1a1a]">Unit {u}</span>
              <span className="text-[12px] text-[#777]">{f.name}</span>
            </div>
          );
        });
      });
    });
  });

  return (
    <div className="flex flex-col gap-[21px] p-[23px] font-sans">
      {/* ── Search ── */}
      <div className="relative">
        <FiSearch
          size={16}
          className="pointer-events-none absolute left-[15px] top-1/2 -translate-y-1/2 text-[#666]"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search building..."
          className="h-[41px] w-full rounded-[14px] border border-[#dcdcdc] bg-white pl-[39px] pr-3 text-[14px] text-[#1a1a1a] outline-none transition placeholder:text-[#777] focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20"
        />
      </div>

      {/* ── Tree ── */}
      <div className="overflow-hidden rounded-[16px] border border-[#dcdcdc] bg-[#fafafa]">
        {rows.length === 0 ? (
          <div className="flex h-[120px] items-center justify-center text-[13px] text-[#888]">
            No buildings found.
          </div>
        ) : (
          <div className="divide-y divide-[#dcdcdc]">{rows}</div>
        )}
      </div>

      {/* ── Add modal ── */}
      {activeModal && (
        <AddModal
          key={`${modal?.kind}-${modal && "fid" in modal ? modal.fid : modal && "bid" in modal ? modal.bid : modal?.pid}`}
          {...activeModal}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
};

export default Page;



// // app/(main)/(dashboard)/(admin)/admin/buildings-floors/page.tsx
// "use client";

// import React, { useEffect, useMemo, useRef, useState } from "react";
// import { FiChevronDown, FiChevronRight, FiPlus, FiSearch, FiX } from "react-icons/fi";
// import { LuBuilding, LuBuilding2, LuLayers } from "react-icons/lu";

// // ─── Types ───
// interface Floor {
//   id: string;
//   name: string;
//   units: string[];
// }
// interface Building {
//   id: string;
//   name: string;
//   floors: Floor[];
// }
// interface Property {
//   id: string;
//   name: string;
//   buildings: Building[];
// }

// type ModalState =
//   | { kind: "building"; pid: string }
//   | { kind: "floor"; pid: string; bid: string }
//   | { kind: "unit"; pid: string; bid: string; fid: string }
//   | null;

// // ─── Static data (replace with API data) ───
// const makeUnits = (floorNo: number, count: number) =>
//   Array.from({ length: count }, (_, i) => `${floorNo}${String(i + 1).padStart(2, "0")}`);

// const makeFloors = (prefix: string, count: number, firstFloorUnits = 32): Floor[] =>
//   Array.from({ length: count }, (_, i) => ({
//     id: `${prefix}-f${i + 1}`,
//     name: `Floor ${i + 1}`,
//     units: makeUnits(i + 1, i === 0 ? firstFloorUnits : 32),
//   }));

// const makeBuildings = (pid: string, names: string[]): Building[] =>
//   names.map((name, i) => ({
//     id: `${pid}-b${i}`,
//     name,
//     floors: makeFloors(`${pid}-b${i}`, 3),
//   }));

// const initialData: Property[] = [
//   {
//     id: "p1",
//     name: "Sunset Ridge Apartments",
//     buildings: [
//       { id: "p1-a", name: "Building A", floors: makeFloors("p1-a", 3, 2) },
//       { id: "p1-b", name: "Building B", floors: makeFloors("p1-b", 3) },
//       { id: "p1-c", name: "Building C", floors: makeFloors("p1-c", 3) },
//     ],
//   },
//   { id: "p2", name: "Harbor View Complex", buildings: makeBuildings("p2", ["Building A", "Building B"]) },
//   { id: "p3", name: "Pine Valley Residences", buildings: makeBuildings("p3", ["Building A", "Building B"]) },
// ];

// // ─── Helpers ───
// const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

// const countLabel = (n: number, word: string, expanded: boolean) =>
//   expanded ? `${n} ${word[0].toUpperCase()}${word.slice(1)}` : `${n} ${word}s`;

// const floorNumber = (name: string) => name.match(/\d+/)?.[0] ?? "";

// // ─── Styles ───
// const addBtnClass =
//   "flex h-[41px] cursor-pointer items-center justify-center gap-[8px] rounded-[10px] border-none bg-[#2b7fff] px-[19px] text-[14px] text-white transition-colors hover:bg-[#1f6fee]";

// const indent = ["pl-[14px]", "pl-[49px]", "pl-[101px]"];

// // ─── Row ───
// interface RowProps {
//   level: 0 | 1 | 2;
//   height: string;
//   icon: React.ReactNode;
//   name: string;
//   bold?: boolean;
//   count: string;
//   chevron?: "down" | "right" | null;
//   onToggle?: () => void;
//   addLabel?: string;
//   onAdd?: () => void;
// }

// const Row = ({ level, height, icon, name, bold, count, chevron, onToggle, addLabel, onAdd }: RowProps) => (
//   <div
//     onClick={onToggle}
//     className={`flex items-center justify-between pr-[14px] ${indent[level]} ${height} ${
//       onToggle ? "cursor-pointer hover:bg-[#f4f4f4]" : ""
//     }`}
//   >
//     <div className="flex items-center">
//       {chevron !== undefined && (
//         <span className="flex w-[14px] shrink-0 items-center justify-center text-[#555]">
//           {chevron === "down" && <FiChevronDown size={15} />}
//           {chevron === "right" && <FiChevronRight size={15} />}
//         </span>
//       )}
//       <span className={chevron !== undefined ? "ml-[11px]" : ""}>{icon}</span>
//       <span
//         className={`ml-[9px] text-[13px] text-[#1a1a1a] ${bold ? "font-bold" : "font-normal"}`}
//       >
//         {name}
//       </span>
//     </div>

//     <div className="flex items-center gap-[7px]">
//       <span className="text-[12px] text-[#1a1a1a]">{count}</span>
//       {addLabel && (
//         <button
//           type="button"
//           onClick={(e) => {
//             e.stopPropagation();
//             onAdd?.();
//           }}
//           className={addBtnClass}
//         >
//           <FiPlus size={16} />
//           {addLabel}
//         </button>
//       )}
//     </div>
//   </div>
// );

// // ─── Modal ───
// interface AddModalProps {
//   title: string;
//   context: string;
//   label: string;
//   placeholder: string;
//   defaultValue: string;
//   submitLabel: string;
//   onClose: () => void;
//   onSubmit: (value: string) => string | void; // return error message to block
// }

// const AddModal = ({
//   title,
//   context,
//   label,
//   placeholder,
//   defaultValue,
//   submitLabel,
//   onClose,
//   onSubmit,
// }: AddModalProps) => {
//   const [value, setValue] = useState(defaultValue);
//   const [error, setError] = useState("");
//   const inputRef = useRef<HTMLInputElement>(null);

//   useEffect(() => {
//     inputRef.current?.focus();
//     inputRef.current?.select();
//     const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
//     window.addEventListener("keydown", onKey);
//     return () => window.removeEventListener("keydown", onKey);
//   }, [onClose]);

//   const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     const trimmed = value.trim();
//     if (!trimmed) {
//       setError(`${label} is required.`);
//       return;
//     }
//     const result = onSubmit(trimmed);
//     if (result) setError(result);
//   };

//   return (
//     <div
//       className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4 font-sans"
//       onClick={onClose}
//     >
//       <form
//         onSubmit={handleSubmit}
//         onClick={(e) => e.stopPropagation()}
//         className="w-full max-w-[400px] rounded-[16px] border border-[#dcdcdc] bg-white px-[20px] pb-[20px] pt-[18px] shadow-[0_20px_60px_rgba(0,0,0,0.15)]"
//       >
//         <div className="flex items-start justify-between">
//           <div>
//             <h3 className="m-0 text-[17px] font-bold leading-[22px] text-[#1a1a1a]">{title}</h3>
//             <p className="m-0 mt-[2px] text-[12px] leading-[16px] text-[#777]">{context}</p>
//           </div>
//           <button
//             type="button"
//             onClick={onClose}
//             aria-label="Close"
//             className="flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-[8px] border-none bg-[#f1f1f1] text-[#666] transition-colors hover:bg-[#e6e6e6]"
//           >
//             <FiX size={15} />
//           </button>
//         </div>

//         <label htmlFor="modal-input" className="mt-[16px] block text-[11px] font-bold leading-[14px] text-[#666]">
//           {label}
//         </label>
//         <input
//           id="modal-input"
//           ref={inputRef}
//           type="text"
//           value={value}
//           onChange={(e) => {
//             setValue(e.target.value);
//             setError("");
//           }}
//           placeholder={placeholder}
//           className="mt-[5px] block h-[38px] w-full rounded-[10px] border border-[#dcdcdc] bg-white px-[12px] text-[13px] text-[#1a1a1a] outline-none transition placeholder:text-[#999] focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20"
//         />
//         {error && <p className="m-0 mt-[6px] text-[12px] text-red-500">{error}</p>}

//         <div className="mt-[18px] flex justify-end gap-[10px]">
//           <button
//             type="button"
//             onClick={onClose}
//             className="h-[34px] cursor-pointer rounded-[8px] border border-[#dcdcdc] bg-white px-[16px] text-[13px] font-bold text-[#1a1a1a] transition-colors hover:bg-[#f4f4f4]"
//           >
//             Cancel
//           </button>
//           <button
//             type="submit"
//             className="h-[34px] cursor-pointer rounded-[8px] border-none bg-[#2b7fff] px-[16px] text-[13px] font-bold text-white transition-colors hover:bg-[#1f6fee]"
//           >
//             {submitLabel}
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// };

// const Page = () => {
//   const [data, setData] = useState<Property[]>(initialData);
//   const [query, setQuery] = useState("");
//   const [open, setOpen] = useState<Set<string>>(new Set(["p1", "p1-a", "p1-a-f1"]));
//   const [modal, setModal] = useState<ModalState>(null);

//   const q = query.trim().toLowerCase();
//   const searching = q.length > 0;

//   // ─── Search filter ───
//   const tree = useMemo<Property[]>(() => {
//     if (!searching) return data;
//     return data.flatMap((p) => {
//       if (p.name.toLowerCase().includes(q)) return [p];
//       const buildings = p.buildings.flatMap((b) => {
//         if (b.name.toLowerCase().includes(q)) return [b];
//         const floors = b.floors.filter((f) => f.name.toLowerCase().includes(q));
//         return floors.length ? [{ ...b, floors }] : [];
//       });
//       return buildings.length ? [{ ...p, buildings }] : [];
//     });
//   }, [data, q, searching]);

//   const isOpen = (id: string, forceWhenSearching = true) =>
//     (searching && forceWhenSearching) || open.has(id);

//   const toggle = (id: string) =>
//     setOpen((prev) => {
//       const next = new Set(prev);
//       if (next.has(id)) next.delete(id);
//       else next.add(id);
//       return next;
//     });

//   const expand = (...ids: string[]) =>
//     setOpen((prev) => {
//       const next = new Set(prev);
//       ids.forEach((id) => next.add(id));
//       return next;
//     });

//   // ─── Modal config ───
//   const modalProps = (): Omit<AddModalProps, "onClose"> | null => {
//     if (!modal) return null;
//     const property = data.find((p) => p.id === modal.pid);
//     if (!property) return null;

//     if (modal.kind === "building") {
//       return {
//         title: "Add Building",
//         context: property.name,
//         label: "Building name",
//         placeholder: "e.g. Building D",
//         defaultValue: `Building ${String.fromCharCode(65 + property.buildings.length)}`,
//         submitLabel: "Add Building",
//         onSubmit: (name) => {
//           // TODO: call your API to create the building
//           if (property.buildings.some((b) => b.name.toLowerCase() === name.toLowerCase()))
//             return "This building already exists.";
//           const id = uid();
//           setData((prev) =>
//             prev.map((p) =>
//               p.id === property.id
//                 ? { ...p, buildings: [...p.buildings, { id, name, floors: [] }] }
//                 : p
//             )
//           );
//           expand(property.id);
//           setModal(null);
//         },
//       };
//     }

//     const building = property.buildings.find((b) => b.id === modal.bid);
//     if (!building) return null;

//     if (modal.kind === "floor") {
//       return {
//         title: "Add Floor",
//         context: `${property.name} • ${building.name}`,
//         label: "Floor name",
//         placeholder: "e.g. Floor 4",
//         defaultValue: `Floor ${building.floors.length + 1}`,
//         submitLabel: "Add Floor",
//         onSubmit: (name) => {
//           // TODO: call your API to create the floor
//           if (building.floors.some((f) => f.name.toLowerCase() === name.toLowerCase()))
//             return "This floor already exists.";
//           const id = uid();
//           setData((prev) =>
//             prev.map((p) =>
//               p.id !== property.id
//                 ? p
//                 : {
//                     ...p,
//                     buildings: p.buildings.map((b) =>
//                       b.id === building.id
//                         ? { ...b, floors: [...b.floors, { id, name, units: [] }] }
//                         : b
//                     ),
//                   }
//             )
//           );
//           expand(property.id, building.id);
//           setModal(null);
//         },
//       };
//     }

//     const floor = building.floors.find((f) => f.id === modal.fid);
//     if (!floor) return null;

//     return {
//       title: "Add Unit",
//       context: `${property.name} • ${building.name} • ${floor.name}`,
//       label: "Unit number",
//       placeholder: `e.g. ${floorNumber(floor.name)}${String(floor.units.length + 1).padStart(2, "0")}`,
//       defaultValue: "",
//       submitLabel: "Add Unit",
//       onSubmit: (unit) => {
//         // TODO: call your API to create the unit
//         if (floor.units.some((u) => u.toLowerCase() === unit.toLowerCase()))
//           return "This unit already exists.";
//         setData((prev) =>
//           prev.map((p) =>
//             p.id !== property.id
//               ? p
//               : {
//                   ...p,
//                   buildings: p.buildings.map((b) =>
//                     b.id !== building.id
//                       ? b
//                       : {
//                           ...b,
//                           floors: b.floors.map((f) =>
//                             f.id === floor.id ? { ...f, units: [...f.units, unit] } : f
//                           ),
//                         }
//                   ),
//                 }
//           )
//         );
//         expand(property.id, building.id, floor.id);
//         setModal(null);
//       },
//     };
//   };

//   const activeModal = modalProps();

//   // ─── Flat row list (keeps the divider lines simple) ───
//   const rows: React.ReactNode[] = [];

//   tree.forEach((p) => {
//     const pOpen = isOpen(p.id);

//     rows.push(
//       <Row
//         key={p.id}
//         level={0}
//         height={pOpen ? "h-[69px]" : "h-[62px]"}
//         icon={
//           <span className="flex h-[34px] w-[34px] items-center justify-center rounded-[9px] bg-[#e3f0ff] text-[#2b7fff]">
//             <LuBuilding2 size={17} />
//           </span>
//         }
//         name={p.name}
//         bold
//         count={`${p.buildings.length} buildings`}
//         chevron={pOpen ? "down" : "right"}
//         onToggle={() => toggle(p.id)}
//         addLabel={pOpen ? "Add Building" : undefined}
//         onAdd={() => setModal({ kind: "building", pid: p.id })}
//       />
//     );

//     if (!pOpen) return;

//     p.buildings.forEach((b) => {
//       const bOpen = isOpen(b.id);

//       rows.push(
//         <Row
//           key={b.id}
//           level={1}
//           height={bOpen ? "h-[69px]" : "h-[55px]"}
//           icon={
//             <span className="flex h-[27px] w-[27px] items-center justify-center rounded-[8px] bg-[#e1f7e7] text-[#22c55e]">
//               <LuBuilding size={14} />
//             </span>
//           }
//           name={b.name}
//           count={countLabel(b.floors.length, "floor", bOpen)}
//           chevron={bOpen ? "down" : "right"}
//           onToggle={() => toggle(b.id)}
//           addLabel={bOpen ? "Add Floor" : undefined}
//           onAdd={() => setModal({ kind: "floor", pid: p.id, bid: b.id })}
//         />
//       );

//       if (!bOpen) return;

//       b.floors.forEach((f) => {
//         const fOpen = isOpen(f.id, false);

//         rows.push(
//           <Row
//             key={f.id}
//             level={2}
//             height={fOpen ? "h-[69px]" : "h-[55px]"}
//             icon={
//               <span className="flex h-[27px] w-[27px] items-center justify-center rounded-[8px] bg-[#fdf0e0] text-[#f59e0b]">
//                 <LuLayers size={14} />
//               </span>
//             }
//             name={f.name}
//             count={countLabel(f.units.length, "unit", fOpen)}
//             onToggle={() => toggle(f.id)}
//             addLabel={fOpen ? "Add Unit" : undefined}
//             onAdd={() => setModal({ kind: "unit", pid: p.id, bid: b.id, fid: f.id })}
//           />
//         );
//       });
//     });
//   });

//   return (
//     <div className="flex flex-col gap-[21px] p-[23px] font-sans">
//       {/* ── Search ── */}
//       <div className="relative">
//         <FiSearch
//           size={16}
//           className="pointer-events-none absolute left-[15px] top-1/2 -translate-y-1/2 text-[#666]"
//         />
//         <input
//           type="text"
//           value={query}
//           onChange={(e) => setQuery(e.target.value)}
//           placeholder="Search building..."
//           className="h-[41px] w-full rounded-[14px] border border-[#dcdcdc] bg-white pl-[39px] pr-3 text-[14px] text-[#1a1a1a] outline-none transition placeholder:text-[#777] focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20"
//         />
//       </div>

//       {/* ── Tree ── */}
//       <div className="overflow-hidden rounded-[16px] border border-[#dcdcdc] bg-[#fafafa]">
//         {rows.length === 0 ? (
//           <div className="flex h-[120px] items-center justify-center text-[13px] text-[#888]">
//             No buildings found.
//           </div>
//         ) : (
//           <div className="divide-y divide-[#dcdcdc]">{rows}</div>
//         )}
//       </div>

//       {/* ── Add modal ── */}
//       {activeModal && (
//         <AddModal
//           key={`${modal?.kind}-${modal && "fid" in modal ? modal.fid : modal && "bid" in modal ? modal.bid : modal?.pid}`}
//           {...activeModal}
//           onClose={() => setModal(null)}
//         />
//       )}
//     </div>
//   );
// };

// export default Page;