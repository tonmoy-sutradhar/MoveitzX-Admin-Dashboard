// app/(main)/(dashboard)/(admin)/admin/dashboard/page.tsx
"use client";

import React from "react";
import Image, { type StaticImageData } from "next/image";
import { Orbitron, Jura } from "next/font/google";

import ApiUsageChart from "../../../../../Components/Dashboard/ApiUsageChart";
import { smoothPath, type Pt } from "../../../../../Components/Dashboard/smoothPath";

import userIcon from "../../../../../assets/image/Muser.png";
import apiIcon from "../../../../../assets/image/api.png";
import earnIcon from "../../../../../assets/image/earn.png";
import QueryError from "../../../../../Components/Common/QueryError";
import { formatMoney, timeAgo } from "../../../../../lib/format";
import { useGetMyProfileQuery } from "../../../../../redux/fetures/profile/profileApi";
import {
  useGetOverviewQuery,
  useGetRecentActivityQuery,
} from "../../../../../redux/fetures/dashboard/dashboardApi";

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-orbitron",
});

const jura = Jura({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jura",
});

// ─── Stat cards ───
interface Stat {
  title: string;
  value: string;
  trend: number[];
  icon: StaticImageData;
  iconClass: string;
}

// Mini mountain graph inside each stat card (181 x 62), last 12 months
const miniLineOf = (trend: number[]) => {
  const max = Math.max(...trend, 1);
  const step = 181 / Math.max(trend.length - 1, 1);
  return smoothPath(trend.map((v, i): Pt => [i * step, 61 - (v / max) * 57]));
};

const Page = () => {
  const { data: profile } = useGetMyProfileQuery();
  const overview = useGetOverviewQuery(undefined, { refetchOnMountOrArgChange: true });
  const activity = useGetRecentActivityQuery(10, { refetchOnMountOrArgChange: true });

  const adminName = profile?.fullName ?? "Admin";
  const { totalUsers, totalApiRequests, totalEarning } = overview.data ?? {};
  const stats: Stat[] = [
    {
      title: "Total Users",
      value: totalUsers?.value.toLocaleString("en-US") ?? "—",
      trend: totalUsers?.trend ?? [],
      icon: userIcon,
      iconClass: "h-[38px]",
    },
    {
      title: "Total API Request",
      value: totalApiRequests?.value.toLocaleString("en-US") ?? "—",
      trend: totalApiRequests?.trend ?? [],
      icon: apiIcon,
      iconClass: "h-[42px]",
    },
    {
      title: "Total Earning",
      value: totalEarning ? formatMoney(totalEarning.value, totalEarning.currency) : "—",
      trend: totalEarning?.trend ?? [],
      icon: earnIcon,
      iconClass: "h-[44px]",
    },
  ];
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div
      className={`${orbitron.variable} ${jura.variable} min-h-screen bg-[#101010] px-[25px] pb-[43px] pt-[23px] font-[family-name:var(--font-jura)]`}
    >
      {/* ── Welcome ── */}
      <p className="m-0 text-[9px] leading-3 text-[#6a6a6a]">{today}</p>
      <h1 className="m-0 mt-1 font-[family-name:var(--font-orbitron)] text-[24px] font-semibold leading-[30px] text-white">
        Welcome back, {adminName}
      </h1>
      <p className="m-0 mt-[13px] text-[10px] leading-[14px] text-[#5a5a5a]">
        Here’s what’s happening across Velocity today.
      </p>

      {/* ── Stat cards ── */}
      {!overview.data && overview.error && (
        <QueryError error={overview.error} onRetry={overview.refetch} />
      )}
      <div className="mt-5 grid grid-cols-1 gap-[23px] md:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="relative h-[105px] overflow-hidden rounded-[14px] border border-[#3a3329] bg-gradient-to-br from-[#221e18] to-[#171717]"
          >
            {/* mini graph */}
            <svg
              viewBox="0 0 181 62"
              className="pointer-events-none absolute bottom-0 right-0 h-[62px] w-[181px]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="miniFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#7a5c1c" stopOpacity="0.45" />
                  <stop offset="1" stopColor="#7a5c1c" stopOpacity="0" />
                </linearGradient>
              </defs>
              {stat.trend.length > 0 && (
                <>
                  <path d={`${miniLineOf(stat.trend)} L181,62 L0,62 Z`} fill="url(#miniFill)" />
                  <path d={miniLineOf(stat.trend)} fill="none" stroke="#5f4b1f" strokeWidth="1.2" />
                </>
              )}
            </svg>

            {/* icon tile */}
            <div className="absolute left-[11px] top-3 flex h-[80px] w-[79px] items-center justify-center rounded-[14px] border border-[#5c4a35] bg-[#2b2620]">
              <Image src={stat.icon} alt="" className={`${stat.iconClass} w-auto object-contain`} />
            </div>

            {/* text */}
            <div className="absolute left-[100px] top-[15px]">
              <p className="m-0 text-[12px] leading-4 text-[#d6a06f]">{stat.title}</p>
              <p className="m-0 mt-[7px] font-[family-name:var(--font-orbitron)] text-[26px] font-bold leading-8 tracking-[0.5px] text-white">
                {stat.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Chart + Recent activity ── */}
      <div className="mt-[19px] grid grid-cols-1 gap-[34px] lg:grid-cols-[728fr_391fr]">
        {/* Interactive API usage chart */}
        <ApiUsageChart />

        {/* Recent activity */}
        <div className="relative min-h-[300px] rounded-[14px] border border-[#2c2c2c] bg-[#1b1b1b]">
          <h2 className="absolute left-[28px] top-5 m-0 font-[family-name:var(--font-orbitron)] text-[16px] font-medium uppercase leading-[18px] text-[#d9d9d9]">
            Recent Activity
          </h2>

          <div className="absolute bottom-[16px] left-[17px] right-[16px] top-[57px] overflow-y-auto [scrollbar-color:#333_transparent] [scrollbar-width:thin]">
            {activity.data ? (
              activity.data.length === 0 ? (
                <p className="m-0 py-8 text-center text-[12px] text-[#6a6a6a]">No activity yet.</p>
              ) : (
                <ul className="m-0 flex list-none flex-col gap-[10px] p-0">
                  {activity.data.map((item) => (
                    <li
                      key={item.id}
                      className="flex h-[50px] shrink-0 items-center gap-[10px] rounded-[10px] border border-[#333] bg-[#262626] pl-[6px] pr-[10px]"
                    >
                      {/* Gemini tile */}
                      <span className="flex h-10 w-10 shrink-0 flex-col items-center justify-center gap-[1px] rounded-[8px] bg-[#e6e6e6]">
                        <svg width="11" height="11" viewBox="0 0 24 24" aria-hidden="true">
                          <defs>
                            <linearGradient id="gem" x1="0" y1="0" x2="1" y2="1">
                              <stop offset="0" stopColor="#4285f4" />
                              <stop offset="1" stopColor="#9b72cb" />
                            </linearGradient>
                          </defs>
                          <path d="M12 0C12 6.6 17.4 12 24 12C17.4 12 12 17.4 12 24C12 17.4 6.6 12 0 12C6.6 12 12 6.6 12 0Z" fill="url(#gem)" />
                        </svg>
                        <span className="text-[6px] font-medium leading-none text-[#333]">Gemini</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] leading-[17px] text-[#b0b0b0]">
                          {item.label}
                          {item.status === "failed" && <span className="text-[#e5675d]"> · Failed</span>}
                        </span>
                        <span className="block truncate text-[10px] leading-[14px] text-[#6a6a6a]">
                          {item.provider} · {item.userName ?? "Deleted user"}
                        </span>
                      </span>
                      <span className="shrink-0 text-[10px] text-[#6a6a6a]">{timeAgo(item.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              )
            ) : activity.error ? (
              <QueryError error={activity.error} onRetry={activity.refetch} />
            ) : (
              <p className="m-0 py-8 text-center text-[12px] text-[#6a6a6a]">Loading…</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;


// // app/(main)/(dashboard)/(admin)/admin/dashboard/page.tsx
// import React from "react";
// import Image, { type StaticImageData } from "next/image";
// import { Orbitron, Jura } from "next/font/google";
// import { FiChevronDown } from "react-icons/fi";

// import userIcon from "../../../../../assets/image/Muser.png";
// import apiIcon from "../../../../../assets/image/api.png";
// import earnIcon from "../../../../../assets/image/earn.png";

// const orbitron = Orbitron({
//   subsets: ["latin"],
//   weight: ["500", "600", "700"],
//   variable: "--font-orbitron",
// });

// const jura = Jura({
//   subsets: ["latin"],
//   weight: ["400", "500", "600"],
//   variable: "--font-jura",
// });

// // ─── Helpers ───
// type Pt = [number, number];

// /** Smooth monotone cubic path (flat peaks/valleys, no overshoot). */
// function smoothPath(pts: Pt[]) {
//   const n = pts.length;
//   const dx: number[] = [];
//   const m: number[] = [];
//   for (let i = 0; i < n - 1; i++) {
//     dx[i] = pts[i + 1][0] - pts[i][0];
//     m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i];
//   }
//   const t: number[] = new Array(n);
//   t[0] = m[0];
//   t[n - 1] = m[n - 2];
//   for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
//   for (let i = 0; i < n - 1; i++) {
//     if (m[i] === 0) {
//       t[i] = 0;
//       t[i + 1] = 0;
//     } else {
//       const a = t[i] / m[i];
//       const b = t[i + 1] / m[i];
//       const s = a * a + b * b;
//       if (s > 9) {
//         const tau = 3 / Math.sqrt(s);
//         t[i] = tau * a * m[i];
//         t[i + 1] = tau * b * m[i];
//       }
//     }
//   }
//   let d = `M${pts[0][0]},${pts[0][1]}`;
//   for (let i = 0; i < n - 1; i++) {
//     const h = dx[i] / 3;
//     const [x0, y0] = pts[i];
//     const [x1, y1] = pts[i + 1];
//     d += ` C${x0 + h},${y0 + t[i] * h} ${x1 - h},${y1 - t[i + 1] * h} ${x1},${y1}`;
//   }
//   return d;
// }

// // ─── Data (replace with API data) ───
// interface Stat {
//   title: string;
//   value: string;
//   icon: StaticImageData;
//   iconClass: string;
// }

// const stats: Stat[] = [
//   { title: "Total Users", value: "24,582", icon: userIcon, iconClass: "h-[38px]" },
//   { title: "Total API Request", value: "24,582", icon: apiIcon, iconClass: "h-[42px]" },
//   { title: "Total Earning", value: "24,582", icon: earnIcon, iconClass: "h-[44px]" },
// ];

// const activities = [{ id: 1, name: "Gemini AI" }];

// // Mini mountain graph inside each stat card (181 x 62)
// const miniPts: Pt[] = [
//   [0, 61], [20, 38], [40, 17], [56, 31], [72, 26],
//   [100, 40], [133, 53], [150, 32], [166, 16], [181, 2],
// ];
// const miniLine = smoothPath(miniPts);
// const miniArea = `${miniLine} L181,62 L0,62 Z`;

// // API usage chart – points are in the chart's own pixel space
// const chartPts: Pt[] = [
//   [183, 503], [262, 431], [343, 506], [436, 349],
//   [490, 402], [520, 407], [592, 489], [660, 410], [717, 354],
// ];
// const chartLine = smoothPath(chartPts);
// const chartArea = `${chartLine} L717,625 L183,625 Z`;

// const yLabels: { label: string; y: number }[] = [
//   { label: "2.5M", y: 326 },
//   { label: "2M", y: 386 },
//   { label: "1.5M", y: 445 },
//   { label: "1M", y: 505 },
//   { label: "500K", y: 566 },
//   { label: "0", y: 625 },
// ];

// const xLabels: { label: string; x: number }[] = [
//   { label: "Jan", x: 178 },
//   { label: "Feb", x: 245 },
//   { label: "Mar", x: 314 },
//   { label: "Apr", x: 383 },
//   { label: "May", x: 451 },
//   { label: "Jun", x: 520 },
//   { label: "Jul", x: 586 },
//   { label: "Aug", x: 652 },
//   { label: "Sep", x: 722 },
// ];

// const Page = () => {
//   const adminName = "Admin";
//   const today = new Date().toLocaleDateString("en-US", {
//     weekday: "long",
//     month: "long",
//     day: "numeric",
//     year: "numeric",
//   });

//   return (
//     <div
//       className={`${orbitron.variable} ${jura.variable} min-h-screen bg-[#101010] px-[25px] pb-[43px] pt-[23px] font-[family-name:var(--font-jura)]`}
//     >
//       {/* ── Welcome ── */}
//       <p className="m-0 text-[9px] leading-3 text-[#6a6a6a]">{today}</p>
//       <h1 className="m-0 mt-1 font-[family-name:var(--font-orbitron)] text-[24px] font-semibold leading-[30px] text-white">
//         Welcome back, {adminName}
//       </h1>
//       <p className="m-0 mt-[13px] text-[10px] leading-[14px] text-[#5a5a5a]">
//         Here’s what’s happening across Velocity today.
//       </p>

//       {/* ── Stat cards ── */}
//       <div className="mt-5 grid grid-cols-1 gap-[23px] md:grid-cols-3">
//         {stats.map((stat) => (
//           <div
//             key={stat.title}
//             className="relative h-[105px] overflow-hidden rounded-[14px] border border-[#3a3329] bg-gradient-to-br from-[#221e18] to-[#171717]"
//           >
//             {/* mini graph */}
//             <svg
//               viewBox="0 0 181 62"
//               className="pointer-events-none absolute bottom-0 right-0 h-[62px] w-[181px]"
//               aria-hidden="true"
//             >
//               <defs>
//                 <linearGradient id="miniFill" x1="0" y1="0" x2="0" y2="1">
//                   <stop offset="0" stopColor="#7a5c1c" stopOpacity="0.45" />
//                   <stop offset="1" stopColor="#7a5c1c" stopOpacity="0" />
//                 </linearGradient>
//               </defs>
//               <path d={miniArea} fill="url(#miniFill)" />
//               <path d={miniLine} fill="none" stroke="#5f4b1f" strokeWidth="1.2" />
//             </svg>

//             {/* icon tile */}
//             <div className="absolute left-[11px] top-3 flex h-[80px] w-[79px] items-center justify-center rounded-[14px] border border-[#5c4a35] bg-[#2b2620]">
//               <Image
//                 src={stat.icon}
//                 alt=""
//                 className={`${stat.iconClass} w-auto object-contain`}
//               />
//             </div>

//             {/* text */}
//             <div className="absolute left-[100px] top-[15px]">
//               <p className="m-0 text-[12px] leading-4 text-[#d6a06f]">{stat.title}</p>
//               <p className="m-0 mt-[7px] font-[family-name:var(--font-orbitron)] text-[26px] font-bold leading-8 tracking-[0.5px] text-white">
//                 {stat.value}
//               </p>
//             </div>
//           </div>
//         ))}
//       </div>

//       {/* ── Chart + Recent activity ── */}
//       <div className="mt-[19px] grid grid-cols-1 gap-[34px] lg:grid-cols-[728fr_391fr]">
//         {/* API usage chart */}
//         <div className="relative aspect-[728/439] w-full overflow-hidden rounded-[14px] border border-[#2c2c2c] bg-[#1b1b1b]">
//           {/* Chart drawing (viewBox uses the design's own pixel coordinates) */}
//           <svg
//             viewBox="25 240 728 439"
//             className="absolute inset-0 h-full w-full"
//             role="img"
//             aria-label="API usage overview chart"
//           >
//             <defs>
//               <linearGradient id="areaFill" gradientUnits="userSpaceOnUse" x1="0" y1="349" x2="0" y2="625">
//                 <stop offset="0" stopColor="#704c00" stopOpacity="1" />
//                 <stop offset="1" stopColor="#704c00" stopOpacity="0" />
//               </linearGradient>
//               <linearGradient id="lineStroke" gradientUnits="userSpaceOnUse" x1="183" y1="0" x2="717" y2="0">
//                 <stop offset="0" stopColor="#c9a883" />
//                 <stop offset="0.5" stopColor="#a77f5c" />
//                 <stop offset="1" stopColor="#85583a" />
//               </linearGradient>
//             </defs>

//             {/* grid lines */}
//             {yLabels.map((l) => (
//               <line
//                 key={l.label}
//                 x1="183"
//                 x2="717"
//                 y1={l.y}
//                 y2={l.y}
//                 stroke="#a8a8a8"
//                 strokeOpacity="0.7"
//                 strokeWidth="1.5"
//                 strokeDasharray="0.1 4.5"
//                 strokeLinecap="round"
//               />
//             ))}

//             {/* y labels */}
//             {yLabels.map((l) => (
//               <text
//                 key={l.label}
//                 x="64"
//                 y={l.y + 5}
//                 fill="#7b8696"
//                 fontSize="14"
//                 fontWeight="700"
//                 style={{ fontFamily: "var(--font-orbitron)" }}
//               >
//                 {l.label}
//               </text>
//             ))}

//             {/* x labels */}
//             {xLabels.map((l) => (
//               <text
//                 key={l.label}
//                 x={l.x}
//                 y="647"
//                 textAnchor="middle"
//                 fill="#7d8a9a"
//                 fontSize="13"
//                 fontWeight="500"
//                 style={{ fontFamily: "var(--font-jura)" }}
//               >
//                 {l.label}
//               </text>
//             ))}

//             {/* area + line */}
//             <path d={chartArea} fill="url(#areaFill)" />
//             <path d={chartLine} fill="none" stroke="url(#lineStroke)" strokeWidth="3" strokeLinecap="round" />

//             {/* peak marker + tooltip */}
//             <circle cx="436" cy="349" r="3" fill="#8a8a8a" />
//             <rect x="408" y="309" width="56" height="32" rx="8" fill="#2a2a2a" stroke="#3a3a3a" />
//             <text
//               x="436"
//               y="330"
//               textAnchor="middle"
//               fill="#ffffff"
//               fontSize="15"
//               fontWeight="500"
//               style={{ fontFamily: "var(--font-jura)" }}
//             >
//               2.5k
//             </text>
//           </svg>

//           {/* Title */}
//           <h2 className="absolute left-[25px] top-5 m-0 font-[family-name:var(--font-orbitron)] text-[16px] font-medium leading-[18px] text-[#d9d9d9]">
//             API Usages Overview
//           </h2>

//           {/* Selects */}
//           <div className="absolute right-[15px] top-[15px] flex items-center gap-[10px]">
//             <div className="relative h-[28px] w-[115px]">
//               <select
//                 defaultValue="2025"
//                 aria-label="Year"
//                 className="h-full w-full cursor-pointer appearance-none rounded-[4px] border-none bg-[#050505] text-center text-[12px] text-white outline-none"
//               >
//                 <option value="2025">2025</option>
//                 <option value="2026">2026</option>
//               </select>
//               <FiChevronDown
//                 size={13}
//                 className="pointer-events-none absolute right-[10px] top-1/2 -translate-y-1/2 text-[#9a9a9a]"
//               />
//             </div>
//             <div className="relative h-[28px] w-[108px]">
//               <select
//                 defaultValue="Yearly"
//                 aria-label="Period"
//                 className="h-full w-full cursor-pointer appearance-none rounded-[6px] border border-[#2a2a2a] bg-[#121212] pl-[7px] text-[12px] text-white outline-none"
//               >
//                 <option value="Yearly">Yearly</option>
//                 <option value="Monthly">Monthly</option>
//                 <option value="Weekly">Weekly</option>
//               </select>
//               <FiChevronDown
//                 size={13}
//                 className="pointer-events-none absolute right-[8px] top-1/2 -translate-y-1/2 text-[#9a9a9a]"
//               />
//             </div>
//           </div>
//         </div>

//         {/* Recent activity */}
//         <div className="relative min-h-[300px] rounded-[14px] border border-[#2c2c2c] bg-[#1b1b1b]">
//           <h2 className="absolute left-[28px] top-5 m-0 font-[family-name:var(--font-orbitron)] text-[16px] font-medium uppercase leading-[18px] text-[#d9d9d9]">
//             Recent Activity
//           </h2>

//           <ul className="absolute left-[17px] right-[16px] top-[57px] m-0 flex list-none flex-col gap-[10px] p-0">
//             {activities.map((item) => (
//               <li
//                 key={item.id}
//                 className="flex h-[50px] items-center gap-[10px] rounded-[10px] border border-[#333] bg-[#262626] pl-[6px]"
//               >
//                 {/* Gemini tile */}
//                 <span className="flex h-10 w-10 shrink-0 flex-col items-center justify-center gap-[1px] rounded-[8px] bg-[#e6e6e6]">
//                   <svg width="11" height="11" viewBox="0 0 24 24" aria-hidden="true">
//                     <defs>
//                       <linearGradient id="gem" x1="0" y1="0" x2="1" y2="1">
//                         <stop offset="0" stopColor="#4285f4" />
//                         <stop offset="1" stopColor="#9b72cb" />
//                       </linearGradient>
//                     </defs>
//                     <path d="M12 0C12 6.6 17.4 12 24 12C17.4 12 12 17.4 12 24C12 17.4 6.6 12 0 12C6.6 12 12 6.6 12 0Z" fill="url(#gem)" />
//                   </svg>
//                   <span className="text-[6px] font-medium leading-none text-[#333]">Gemini</span>
//                 </span>
//                 <span className="text-[14px] text-[#b0b0b0]">{item.name}</span>
//               </li>
//             ))}
//           </ul>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Page;