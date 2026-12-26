// app/Components/Dashboard/ApiUsageChart.tsx
"use client";

import React, { useId, useMemo, useRef, useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import QueryError from "../Common/QueryError";
import { humanize } from "../../lib/format";
import {
  useGetApiUsageQuery,
  type ApiUsage,
  type UsagePeriod,
} from "../../redux/fetures/dashboard/dashboardApi";
import { smoothPath, type Pt } from "./smoothPath";

// ─── Geometry (the design's own pixel space, scaled by the SVG viewBox) ───
const VIEW = { x: 25, y: 240, w: 728, h: 439 };
const PLOT = { left: 183, right: 717, top: 326, bottom: 625 };

const FIRST_YEAR = 2025;
const PERIODS: UsagePeriod[] = ["yearly", "monthly", "weekly"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// ─── Helpers ───
function niceScale(max: number) {
  const raw = Math.max(max, 5) / 5;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  // request counts are whole numbers, so the steps are too
  const step =
    [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw && Number.isInteger(s)) ?? 10 * mag;
  const top = Math.ceil(Math.max(max, 5) / step) * step;
  const ticks: number[] = [];
  for (let v = 0; v <= top; v += step) ticks.push(v);
  return { top, ticks };
}

function formatValue(v: number) {
  if (v >= 1_000_000) return `${+(v / 1_000_000).toFixed(2)}M`;
  if (v >= 1_000) return `${+(v / 1_000).toFixed(1)}K`;
  return `${Math.round(v)}`;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Points up to today; the rest of the current year / month has not happened yet. */
function pastPoints({ points, timezone }: ApiUsage) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const past = points.filter((p) => p.key <= today.slice(0, p.key.length));
  return past.length ? past : points.slice(0, 1);
}

// ─── Drawing ───
const UsagePlot = ({ usage }: { usage: ApiUsage }) => {
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const data = useMemo(() => pastPoints(usage), [usage]);
  const { top, ticks } = useMemo(() => niceScale(Math.max(...data.map((d) => d.total))), [data]);

  const stepX = (PLOT.right - PLOT.left) / Math.max(usage.points.length - 1, 1);
  const plotH = PLOT.bottom - PLOT.top;

  const points = useMemo(
    () => data.map((d, i): Pt => [PLOT.left + i * stepX, PLOT.bottom - (d.total / top) * plotH]),
    [data, stepX, top, plotH]
  );

  const line = useMemo(() => smoothPath(points), [points]);
  const area = `${line} L${points[points.length - 1][0]},${PLOT.bottom} L${PLOT.left},${PLOT.bottom} Z`;
  const minY = Math.min(...points.map((p) => p[1]));

  // Peak is shown by default; hovering moves the tooltip.
  const peakIdx = data.reduce((best, d, i) => (d.total > data[best].total ? i : best), 0);
  const active = Math.min(hover ?? peakIdx, data.length - 1);
  const [px, py] = points[active];
  const current = data[active];
  const previous = active > 0 ? data[active - 1] : null;
  // a change from 0 has no percentage
  const change = previous?.total ? ((current.total - previous.total) / previous.total) * 100 : null;

  const first = data[0];
  const last = data[data.length - 1];
  const growth = first.total && data.length > 1 ? ((last.total - first.total) / first.total) * 100 : null;

  // Tooltip box
  const TW = 100;
  const TH = 50;
  const tx = clamp(px - TW / 2, PLOT.left - 40, VIEW.x + VIEW.w - 8 - TW);
  const above = py - TH - 14 >= VIEW.y + 52;
  const ty = above ? py - TH - 14 : py + 14;

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = VIEW.x + ((e.clientX - rect.left) / rect.width) * VIEW.w;
    setHover(clamp(Math.round((x - PLOT.left) / stepX), 0, data.length - 1));
  };

  const animKey = `${usage.period}-${usage.points[0].key}`;

  return (
    <>
      <style>{`
        @keyframes chartDraw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        @keyframes chartFade { from { opacity: 0; } to { opacity: 1; } }
        .chart-line { stroke-dasharray: 1; animation: chartDraw 1.1s ease-out both; }
        .chart-area { animation: chartFade 1.1s ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .chart-line, .chart-area { animation: none; stroke-dasharray: none; }
        }
      `}</style>

      <svg
        ref={svgRef}
        viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
        className="absolute inset-0 h-full w-full"
        style={{ touchAction: "pan-y" }}
        role="img"
        aria-label={`API usage, ${usage.period} view. Peak ${formatValue(
          data[peakIdx].total
        )} in ${data[peakIdx].label}.`}
        onPointerMove={handleMove}
        onPointerDown={handleMove}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={`${uid}-area`} gradientUnits="userSpaceOnUse" x1="0" y1={minY} x2="0" y2={PLOT.bottom}>
            <stop offset="0" stopColor="#704c00" stopOpacity="1" />
            <stop offset="1" stopColor="#704c00" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${uid}-line`} gradientUnits="userSpaceOnUse" x1={PLOT.left} y1="0" x2={PLOT.right} y2="0">
            <stop offset="0" stopColor="#c9a883" />
            <stop offset="0.5" stopColor="#a77f5c" />
            <stop offset="1" stopColor="#85583a" />
          </linearGradient>
        </defs>

        {/* grid lines + y labels */}
        {ticks.map((t) => {
          const y = PLOT.bottom - (t / top) * plotH;
          return (
            <g key={t}>
              <line
                x1={PLOT.left}
                x2={PLOT.right}
                y1={y}
                y2={y}
                stroke="#a8a8a8"
                strokeOpacity="0.7"
                strokeWidth="1.5"
                strokeDasharray="0.1 4.5"
                strokeLinecap="round"
              />
              <text
                x="64"
                y={y + 5}
                fill="#7b8696"
                fontSize="14"
                fontWeight="700"
                style={{ fontFamily: "var(--font-orbitron)" }}
              >
                {formatValue(t)}
              </text>
            </g>
          );
        })}

        {/* x labels (active one is highlighted, a full month shows every 5th day) */}
        {usage.points.map((d, i) => (
          <text
            key={d.key}
            x={PLOT.left + i * stepX}
            y="647"
            textAnchor="middle"
            fill={i === active ? "#d6a06f" : "#7d8a9a"}
            fontSize="13"
            fontWeight="500"
            style={{ fontFamily: "var(--font-jura)", transition: "fill .15s" }}
          >
            {usage.points.length <= 12 || i % 5 === 0 ? d.label : ""}
          </text>
        ))}

        {/* area + line (re-animates when the data set changes) */}
        <path key={`a-${animKey}`} className="chart-area" d={area} fill={`url(#${uid}-area)`} />
        <path
          key={`l-${animKey}`}
          className="chart-line"
          d={line}
          pathLength={1}
          fill="none"
          stroke={`url(#${uid}-line)`}
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* guide line + point */}
        <line
          x1={px}
          x2={px}
          y1={py}
          y2={PLOT.bottom}
          stroke="#d6a06f"
          strokeOpacity="0.45"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <circle cx={px} cy={py} r="9" fill="#d6a06f" fillOpacity="0.18" />
        <circle cx={px} cy={py} r="4.5" fill="#1b1b1b" stroke="#d6a06f" strokeWidth="2" />

        {/* tooltip */}
        <g style={{ pointerEvents: "none" }}>
          <rect x={tx} y={ty} width={TW} height={TH} rx="10" fill="#2a2a2a" stroke="#3a3a3a" />
          <text
            x={tx + TW / 2}
            y={ty + 21}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="15"
            fontWeight="600"
            style={{ fontFamily: "var(--font-jura)" }}
          >
            {formatValue(current.total)}
          </text>
          <text
            x={tx + TW / 2}
            y={ty + 38}
            textAnchor="middle"
            fontSize="11"
            fontWeight="500"
            style={{ fontFamily: "var(--font-jura)" }}
          >
            <tspan fill="#9a9a9a">{current.label}</tspan>
            {change !== null && (
              <tspan fill={change >= 0 ? "#5fbf7a" : "#e5675d"}>
                {"  "}
                {change >= 0 ? "▲" : "▼"} {Math.abs(change).toFixed(1)}%
              </tspan>
            )}
          </text>
        </g>
      </svg>

      {/* Progress summary */}
      <div className="absolute left-[25px] top-[46px] flex items-center gap-2 text-[11px] leading-[14px]">
        {growth !== null && (
        <span
          className={`rounded-[4px] px-[6px] py-[2px] font-medium ${
            growth >= 0 ? "bg-[#5fbf7a]/15 text-[#5fbf7a]" : "bg-[#e5675d]/15 text-[#e5675d]"
          }`}
        >
          {growth >= 0 ? "▲" : "▼"} {Math.abs(growth).toFixed(0)}% since {first.label}
        </span>
        )}
        <span className="text-[#7b8696]">
          Peak {formatValue(data[peakIdx].total)} · {data[peakIdx].label}
        </span>
      </div>
    </>
  );
};

// ─── Component ───
const ApiUsageChart = () => {
  const now = new Date();
  const thisYear = now.getFullYear();
  const lastMonthOf = (y: number) => (y === thisYear ? now.getMonth() + 1 : 12);
  const years = Array.from({ length: thisYear - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);

  const [period, setPeriod] = useState<UsagePeriod>("yearly");
  const [year, setYear] = useState(thisYear);
  const [month, setMonth] = useState(now.getMonth() + 1);

  const changeYear = (y: number) => {
    setYear(y);
    setMonth((m) => Math.min(m, lastMonthOf(y)));
  };

  // currentData: never show one period's numbers under another period's name
  const { currentData: usage, error, refetch } = useGetApiUsageQuery(
    {
      period,
      ...(period !== "weekly" && { year }),
      ...(period === "monthly" && { month }),
    },
    { refetchOnMountOrArgChange: true }
  );

  return (
    <div className="relative aspect-[728/439] w-full overflow-hidden rounded-[14px] border border-[#2c2c2c] bg-[#1b1b1b]">
      {usage ? (
        <UsagePlot usage={usage} />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-[12px] text-[#6a6a6a]">
          {error ? <QueryError error={error} onRetry={refetch} /> : "Loading…"}
        </div>
      )}

      {/* Title */}
      <h2 className="absolute left-[25px] top-5 m-0 font-[family-name:var(--font-orbitron)] text-[16px] font-medium leading-[18px] text-[#d9d9d9]">
        API Usages Overview
      </h2>

      {/* Selects */}
      <div className="absolute right-[15px] top-[15px] flex items-center gap-[10px]">
        {period === "monthly" && (
          <div className="relative h-[28px] w-[80px]">
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              aria-label="Month"
              className="h-full w-full cursor-pointer appearance-none rounded-[4px] border-none bg-[#050505] pl-[10px] text-[12px] text-white outline-none"
            >
              {MONTHS.slice(0, lastMonthOf(year)).map((label, i) => (
                <option key={label} value={i + 1}>
                  {label}
                </option>
              ))}
            </select>
            <FiChevronDown
              size={13}
              className="pointer-events-none absolute right-[8px] top-1/2 -translate-y-1/2 text-[#9a9a9a]"
            />
          </div>
        )}
        {/* "Weekly" is always the last 7 days, so it has no year */}
        {period !== "weekly" && (
        <div className="relative h-[28px] w-[80px]">
          <select
            value={year}
            onChange={(e) => changeYear(Number(e.target.value))}
            aria-label="Year"
            className="h-full w-full cursor-pointer appearance-none rounded-[4px] border-none bg-[#050505] pl-[10px] text-[12px] text-white outline-none"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <FiChevronDown
            size={13}
            className="pointer-events-none absolute right-[10px] top-1/2 -translate-y-1/2 text-[#9a9a9a]"
          />
        </div>
        )}
        <div className="relative h-[28px] w-[90px]">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as UsagePeriod)}
            aria-label="Period"
            className="h-full w-full cursor-pointer appearance-none rounded-[6px] border border-[#2a2a2a] bg-[#121212] pl-[7px] text-[12px] text-white outline-none"
          >
            {PERIODS.map((p) => (
              <option key={p} value={p}>
                {humanize(p)}
              </option>
            ))}
          </select>
          <FiChevronDown
            size={13}
            className="pointer-events-none absolute right-[8px] top-1/2 -translate-y-1/2 text-[#9a9a9a]"
          />
        </div>
      </div>
    </div>
  );
};

export default ApiUsageChart;
