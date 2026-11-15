// app/(main)/(dashboard)/(admin)/admin/reports/page.tsx
"use client";

import React, { useState } from "react";

// ─── Types ───
type Period = "Weekly" | "Monthly";

interface DayBar {
  label: string;
  value: number; // percent
  highlight?: boolean;
}

interface PropertyRow {
  name: string;
  services: number;
  completed: number;
  missed: number;
  issues: number;
}

interface DriverRow {
  name: string;
  properties: number;
  units: number;
  missed: number;
  completion: number;
  duration: string;
}

interface Stat {
  label: string;
  value: string;
  caption: string;
  color: string;
}

interface PeriodData {
  stats: Stat[];
  bars: DayBar[];
  properties: PropertyRow[];
  drivers: DriverRow[];
}

// ─── Static data (replace with API data) ───
const data: Record<Period, PeriodData> = {
  Weekly: {
    stats: [
      { label: "Completion rate", value: "94.2%", caption: "Completed + assigned units", color: "#16a34a" },
      { label: "Missed pickup rate", value: "5.8%", caption: "Missed + assigned units", color: "#dc2626" },
      { label: "Late pickup requests", value: "18", caption: "$270 collected", color: "#1a1a1a" },
    ],
    bars: [
      { label: "Mon", value: 92 },
      { label: "Tue", value: 95 },
      { label: "Wed", value: 90, highlight: true },
      { label: "Thu", value: 97 },
      { label: "Fri", value: 94 },
      { label: "Sat", value: 55 },
      { label: "Sun", value: 93 },
    ],
    properties: [
      { name: "Sunset Ridge Apts", services: 5, completed: 180, missed: 9, issues: 3 },
      { name: "Oak Park Residences", services: 5, completed: 240, missed: 6, issues: 1 },
      { name: "Maple Court", services: 4, completed: 150, missed: 11, issues: 4 },
      { name: "Lakeview Towers", services: 5, completed: 200, missed: 4, issues: 0 },
    ],
    drivers: [
      { name: "John Mathews", properties: 1, units: 312, missed: 9, completion: 97, duration: "1h 32m" },
      { name: "Ana Silva", properties: 1, units: 298, missed: 12, completion: 96, duration: "1h 41m" },
      { name: "Dev Patel", properties: 1, units: 221, missed: 17, completion: 93, duration: "1h 55m" },
    ],
  },
  Monthly: {
    stats: [
      { label: "Completion rate", value: "93.6%", caption: "Completed + assigned units", color: "#16a34a" },
      { label: "Missed pickup rate", value: "6.4%", caption: "Missed + assigned units", color: "#dc2626" },
      { label: "Late pickup requests", value: "74", caption: "$1,110 collected", color: "#1a1a1a" },
    ],
    bars: [
      { label: "Wk 1", value: 94 },
      { label: "Wk 2", value: 92 },
      { label: "Wk 3", value: 89, highlight: true },
      { label: "Wk 4", value: 96 },
    ],
    properties: [
      { name: "Sunset Ridge Apts", services: 20, completed: 720, missed: 38, issues: 11 },
      { name: "Oak Park Residences", services: 20, completed: 960, missed: 24, issues: 5 },
      { name: "Maple Court", services: 16, completed: 600, missed: 44, issues: 14 },
      { name: "Lakeview Towers", services: 20, completed: 800, missed: 16, issues: 2 },
    ],
    drivers: [
      { name: "John Mathews", properties: 4, units: 1248, missed: 36, completion: 97, duration: "1h 30m" },
      { name: "Ana Silva", properties: 4, units: 1192, missed: 48, completion: 96, duration: "1h 42m" },
      { name: "Dev Patel", properties: 4, units: 884, missed: 68, completion: 93, duration: "1h 52m" },
    ],
  },
};

const periods: Period[] = ["Weekly", "Monthly"];

// ─── Helpers ───
const completionBadge = (value: number): React.CSSProperties =>
  value >= 95
    ? { background: "#dcfce7", color: "#16a34a" }
    : { background: "#ffedd5", color: "#ea580c" };

const PLOT_HEIGHT = 112; // px, 100% bar height

// ─── Shared styles (inline, so they never depend on class generation) ───
const card: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #dcdcdc",
  borderRadius: 14,
};

const cardTitle: React.CSSProperties = {
  margin: 0,
  fontSize: 16,
  fontWeight: 700,
  lineHeight: "20px",
  color: "#1a1a1a",
};

const tableBox: React.CSSProperties = {
  border: "1px solid #dcdcdc",
  borderRadius: 10,
  overflow: "hidden",
  background: "#fff",
};

const th: React.CSSProperties = {
  height: 32,
  padding: "0 12px",
  textAlign: "left",
  fontSize: 11,
  fontWeight: 700,
  color: "#666",
  background: "#fafafa",
  whiteSpace: "nowrap",
};

const td: React.CSSProperties = {
  height: 40,
  padding: "0 12px",
  fontSize: 12,
  color: "#1a1a1a",
  borderTop: "1px solid #e5e5e5",
  whiteSpace: "nowrap",
};

const Page = () => {
  const [period, setPeriod] = useState<Period>("Weekly");
  const { stats, bars, properties, drivers } = data[period];

  return (
    <div
      className="font-sans"
      style={{ display: "flex", flexDirection: "column", gap: 20, padding: 16 }}
    >
      {/* ── Period toggle ── */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {periods.map((p) => {
          const active = period === p;
          return (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              aria-pressed={active}
              style={{
                height: 28,
                padding: "0 16px",
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                border: `1px solid ${active ? "#2b7fff" : "#dcdcdc"}`,
                background: active ? "#2b7fff" : "#fff",
                color: active ? "#fff" : "#666",
                transition: "background 0.15s",
              }}
            >
              {p}
            </button>
          );
        })}
      </div>

      {/* ── Stat cards ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 18,
        }}
      >
        {stats.map((s) => (
          <div key={s.label} style={{ ...card, padding: "16px 16px 14px" }}>
            <p style={{ margin: 0, fontSize: 13, lineHeight: "16px", color: "#777" }}>
              {s.label}
            </p>
            <p
              style={{
                margin: "4px 0 0",
                fontSize: 30,
                fontWeight: 700,
                lineHeight: "36px",
                color: s.color,
              }}
            >
              {s.value}
            </p>
            <p style={{ margin: "2px 0 0", fontSize: 11, lineHeight: "14px", color: "#777" }}>
              {s.caption}
            </p>
          </div>
        ))}
      </div>

      {/* ── Chart + Property performance ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
          gap: 18,
          alignItems: "start",
        }}
      >
        {/* Completion rate by day */}
        {/* <div style={{ ...card, padding: 18 }}>
          <h2 style={cardTitle}>
            {period === "Weekly" ? "Completion rate by day" : "Completion rate by week"}
          </h2>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-around",
              gap: 12,
              marginTop: 18,
              paddingBottom: 2,
              borderBottom: "1px solid #e5e5e5",
              overflowX: "auto",
            }}
          >
            {bars.map((b) => {
              const barHeight = Math.round((b.value / 100) * PLOT_HEIGHT);
              return (
                <div
                  key={b.label}
                  style={{
                    flex: "1 1 0",
                    maxWidth: 56,
                    minWidth: 32,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    height: PLOT_HEIGHT + 22,
                  }}
                >
                  <span
                    style={{
                      marginBottom: 4,
                      fontSize: 11,
                      fontWeight: 700,
                      lineHeight: "14px",
                      color: b.highlight ? "#ea580c" : "#1a1a1a",
                    }}
                  >
                    {b.value}%
                  </span>
                  <div
                    title={`${b.label}: ${b.value}%`}
                    style={{
                      width: "100%",
                      height: barHeight,
                      background: b.highlight ? "#ea580c" : "#2b7fff",
                      borderRadius: "6px 6px 0 0",
                      transition: "height 0.3s ease",
                    }}
                  />
                </div>
              );
            })}
          </div>

          
          <div
            style={{
              display: "flex",
              justifyContent: "space-around",
              gap: 12,
              marginTop: 8,
            }}
          >
            {bars.map((b) => (
              <span
                key={b.label}
                style={{
                  flex: "1 1 0",
                  maxWidth: 56,
                  minWidth: 32,
                  textAlign: "center",
                  fontSize: 11,
                  color: "#777",
                }}
              >
                {b.label}
              </span>
            ))}
          </div>
        </div> */}

        {/* Property performance */}
        <div style={{ ...card, padding: 18 }}>
          <h2 style={cardTitle}>Property performance</h2>

          <div style={{ ...tableBox, marginTop: 12 }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", minWidth: 420, borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={th}>Property</th>
                    <th style={th}>Services</th>
                    <th style={th}>Completed</th>
                    <th style={th}>Missed</th>
                    <th style={th}>Issues</th>
                  </tr>
                </thead>
                <tbody>
                  {properties.map((p) => (
                    <tr key={p.name} className="hover:bg-[#f7f9fc]">
                      <td style={td}>{p.name}</td>
                      <td style={td}>{p.services}</td>
                      <td style={td}>{p.completed}</td>
                      <td style={td}>{p.missed}</td>
                      <td style={td}>{p.issues}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* ── Driver performance ── */}
      <div style={{ ...card, padding: 18 }}>
        <h2 style={cardTitle}>Driver performance</h2>

        <div style={{ ...tableBox, marginTop: 12 }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", minWidth: 680, borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={th}>Driver</th>
                  <th style={th}>Properties completed</th>
                  <th style={th}>Units serviced</th>
                  <th style={th}>Missed units</th>
                  <th style={th}>Completion %</th>
                  <th style={th}>Avg duration</th>
                </tr>
              </thead>
              <tbody>
                {drivers.map((d) => (
                  <tr key={d.name} className="hover:bg-[#f7f9fc]">
                    <td style={td}>{d.name}</td>
                    <td style={td}>{d.properties}</td>
                    <td style={td}>{d.units}</td>
                    <td style={td}>{d.missed}</td>
                    <td style={td}>
                      <span
                        style={{
                          ...completionBadge(d.completion),
                          display: "inline-flex",
                          alignItems: "center",
                          height: 20,
                          padding: "0 9px",
                          borderRadius: 999,
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        {d.completion}%
                      </span>
                    </td>
                    <td style={td}>{d.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;


// // app/(main)/(dashboard)/(admin)/admin/reports/page.tsx
// "use client";

// import React, { useState } from "react";

// // ─── Types ───
// type Period = "Weekly" | "Monthly";

// interface DayBar {
//   day: string;
//   value: number; // percent
//   highlight?: boolean;
// }

// interface PropertyRow {
//   name: string;
//   services: number;
//   completed: number;
//   missed: number;
//   issues: number;
// }

// interface DriverRow {
//   name: string;
//   properties: number;
//   units: number;
//   missed: number;
//   completion: number;
//   duration: string;
// }

// // ─── Static data (replace with API data) ───
// const periods: Period[] = ["Weekly", "Monthly"];

// const stats = [
//   { label: "Completion rate", value: "94.2%", caption: "Completed + assigned units", color: "text-[#16a34a]" },
//   { label: "Missed pickup rate", value: "5.8%", caption: "Missed + assigned units", color: "text-[#dc2626]" },
//   { label: "Late pickup requests", value: "18", caption: "$270 collected", color: "text-[#1a1a1a]" },
// ];

// const bars: DayBar[] = [
//   { day: "Mon", value: 92 },
//   { day: "Tue", value: 95 },
//   { day: "Wed", value: 90, highlight: true },
//   { day: "Thu", value: 97 },
//   { day: "Fri", value: 94 },
//   { day: "Sat", value: 55 },
//   { day: "Sun", value: 93 },
// ];

// const properties: PropertyRow[] = [
//   { name: "Sunset Ridge Apts", services: 5, completed: 180, missed: 9, issues: 3 },
//   { name: "Oak Park Residences", services: 5, completed: 240, missed: 6, issues: 1 },
//   { name: "Maple Court", services: 4, completed: 150, missed: 11, issues: 4 },
//   { name: "Lakeview Towers", services: 5, completed: 200, missed: 4, issues: 0 },
// ];

// const drivers: DriverRow[] = [
//   { name: "John Mathews", properties: 1, units: 312, missed: 9, completion: 97, duration: "1h 32m" },
//   { name: "Ana Silva", properties: 1, units: 298, missed: 12, completion: 96, duration: "1h 41m" },
//   { name: "Dev Patel", properties: 1, units: 221, missed: 17, completion: 93, duration: "1h 55m" },
// ];

// // ─── Styles ───
// const cardClass = "rounded-[14px] border border-[#dcdcdc] bg-white";
// const titleClass = "m-0 text-[15px] font-bold leading-[20px] text-[#1a1a1a]";
// const tableWrapClass = "overflow-hidden rounded-[10px] border border-[#dcdcdc] bg-white";

// const propertyGrid = "grid grid-cols-[148fr_67fr_81fr_67fr_60fr] items-center pl-[12px]";
// const driverGrid = "grid grid-cols-[182fr_155fr_126fr_111fr_111fr_1fr] items-center pl-[12px]";

// const completionStyle = (value: number) =>
//   value >= 95 ? "bg-[#dcfce7] text-[#16a34a]" : "bg-[#ffedd5] text-[#ea580c]";

// // Bar height: 100% = 100px (screenshot-e 97% ≈ 99px)
// const BAR_MAX = 102;

// const Page = () => {
//   const [period, setPeriod] = useState<Period>("Weekly");

//   return (
//     <div className="flex flex-col gap-[20px] p-[15px] font-sans">
//       {/* ── Period toggle ── */}
//       <div className="flex items-center gap-[7px]">
//         {periods.map((p) => (
//           <button
//             key={p}
//             type="button"
//             onClick={() => setPeriod(p)}
//             className={`h-[24px] cursor-pointer rounded-full border px-[12px] text-[11px] font-bold transition-colors ${
//               period === p
//                 ? "border-[#2b7fff] bg-[#2b7fff] text-white"
//                 : "border-[#dcdcdc] bg-white text-[#666] hover:bg-[#f4f4f4]"
//             }`}
//           >
//             {p}
//           </button>
//         ))}
//       </div>

//       {/* ── Stat cards ── */}
//       <div className="grid grid-cols-1 gap-[18px] md:grid-cols-3">
//         {stats.map((s) => (
//           <div key={s.label} className={`${cardClass} h-[88px] px-[15px] pt-[14px]`}>
//             <p className="m-0 text-[11px] leading-[14px] text-[#777]">{s.label}</p>
//             <p className={`m-0 mt-[2px] text-[24px] font-bold leading-[30px] ${s.color}`}>
//               {s.value}
//             </p>
//             <p className="m-0 mt-[1px] text-[9px] leading-[12px] text-[#777]">{s.caption}</p>
//           </div>
//         ))}
//       </div>

//       {/* ── Chart + Property performance ── */}
//       <div className="grid grid-cols-1 items-start gap-[18px] lg:grid-cols-2">
//         {/* Completion rate by day */}
//         <div className={`${cardClass} h-[187px] px-[15px] pt-[15px]`}>
//           <h2 className={titleClass}>Completion rate by day</h2>

//           <div className="mt-[8px] flex items-end gap-[26px] overflow-x-auto pl-[15px]">
//             {bars.map((b) => (
//               <div key={b.day} className="flex w-[44px] shrink-0 flex-col items-center">
//                 <div
//                   className="relative flex w-full items-start justify-center"
//                   style={{ height: `${BAR_MAX}px` }}
//                 >
//                   <div
//                     className="absolute bottom-0 w-full rounded-t-[3px]"
//                     style={{
//                       height: `${(b.value / 100) * BAR_MAX}px`,
//                       background: b.highlight ? "#ea580c" : "#2b7fff",
//                     }}
//                   />
//                   <span
//                     className="absolute text-[8px] font-bold leading-[10px] text-[#1a1a1a]"
//                     style={{ bottom: `${(b.value / 100) * BAR_MAX - 4}px` }}
//                   >
//                     {b.value}%
//                   </span>
//                 </div>
//                 <span className="mt-[8px] text-[9px] leading-[11px] text-[#777]">{b.day}</span>
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* Property performance */}
//         <div className={`${cardClass} px-[15px] pb-[15px] pt-[15px]`}>
//           <h2 className={titleClass}>Property performance</h2>

//           <div className={`${tableWrapClass} mt-[10px]`}>
//             <div className="overflow-x-auto">
//               <div className="min-w-[420px]">
//                 <div className={`${propertyGrid} h-[28px] bg-[#fafafa] text-[9px] font-bold text-[#666]`}>
//                   <span>Property</span>
//                   <span>Services</span>
//                   <span>Completed</span>
//                   <span>Missed</span>
//                   <span>Issues</span>
//                 </div>

//                 {properties.map((p, i) => (
//                   <div
//                     key={p.name}
//                     className={`${propertyGrid} h-[33px] text-[10px] text-[#1a1a1a] ${
//                       i !== properties.length - 1 ? "border-b border-[#e5e5e5]" : ""
//                     }`}
//                   >
//                     <span className="truncate pr-2">{p.name}</span>
//                     <span>{p.services}</span>
//                     <span>{p.completed}</span>
//                     <span>{p.missed}</span>
//                     <span>{p.issues}</span>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* ── Driver performance ── */}
//       <div className={`${cardClass} px-[15px] pb-[15px] pt-[15px]`}>
//         <h2 className={titleClass}>Driver performance</h2>

//         <div className={`${tableWrapClass} mt-[11px]`}>
//           <div className="overflow-x-auto">
//             <div className="min-w-[700px]">
//               <div className={`${driverGrid} h-[28px] bg-[#fafafa] text-[9px] font-bold text-[#666]`}>
//                 <span>Driver</span>
//                 <span>Properties completed</span>
//                 <span>Units serviced</span>
//                 <span>Missed units</span>
//                 <span>Completion %</span>
//                 <span>Avg duration</span>
//               </div>

//               {drivers.map((d, i) => (
//                 <div
//                   key={d.name}
//                   className={`${driverGrid} h-[37px] text-[10px] text-[#1a1a1a] ${
//                     i !== drivers.length - 1 ? "border-b border-[#e5e5e5]" : ""
//                   }`}
//                 >
//                   <span>{d.name}</span>
//                   <span>{d.properties}</span>
//                   <span>{d.units}</span>
//                   <span>{d.missed}</span>
//                   <span>
//                     <span
//                       className={`inline-flex h-[16px] items-center rounded-full px-[7px] text-[9px] font-bold ${completionStyle(d.completion)}`}
//                     >
//                       {d.completion}%
//                     </span>
//                   </span>
//                   <span>{d.duration}</span>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Page;