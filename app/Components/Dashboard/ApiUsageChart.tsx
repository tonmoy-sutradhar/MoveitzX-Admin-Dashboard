// app/Components/Dashboard/ApiUsageChart.tsx
"use client";

import React, { useId, useMemo, useRef, useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import { smoothPath, type Pt } from "./smoothPath";

// ─── Types ───
type Period = "Yearly" | "Monthly" | "Weekly";

interface DataPoint {
  label: string;
  value: number;
}

// ─── Geometry (the design's own pixel space, scaled by the SVG viewBox) ───
const VIEW = { x: 25, y: 240, w: 728, h: 439 };
const PLOT = { left: 183, right: 717, top: 326, bottom: 625 };

const YEARS = ["2025", "2026"];
const PERIODS: Period[] = ["Yearly", "Monthly", "Weekly"];

// ─── Sample data (TODO: replace getSeries with your API call) ───
const BASE: Record<Period, DataPoint[]> = {
  Yearly: [
    { label: "Jan", value: 1_000_000 },
    { label: "Feb", value: 1_600_000 },
    { label: "Mar", value: 1_000_000 },
    { label: "Apr", value: 1_750_000 },
    { label: "May", value: 2_300_000 },
    { label: "Jun", value: 1_850_000 },
    { label: "Jul", value: 1_150_000 },
    { label: "Aug", value: 1_750_000 },
    { label: "Sep", value: 2_280_000 },
  ],
  Monthly: [
    { label: "1", value: 62_000 },
    { label: "5", value: 48_000 },
    { label: "10", value: 85_000 },
    { label: "15", value: 70_000 },
    { label: "20", value: 110_000 },
    { label: "25", value: 92_000 },
    { label: "30", value: 128_000 },
  ],
  Weekly: [
    { label: "Mon", value: 21_000 },
    { label: "Tue", value: 34_000 },
    { label: "Wed", value: 28_000 },
    { label: "Thu", value: 46_000 },
    { label: "Fri", value: 52_000 },
    { label: "Sat", value: 38_000 },
    { label: "Sun", value: 44_000 },
  ],
};

function getSeries(year: string, period: Period): DataPoint[] {
  const factor = year === "2026" ? 1.06 : 1;
  return BASE[period].map((d) => ({ ...d, value: Math.round(d.value * factor) }));
}

// ─── Helpers ───
function niceScale(max: number) {
  const raw = max / 5;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const top = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = 0; v <= top + step / 1000; v += step) ticks.push(v);
  return { top, ticks };
}

function formatValue(v: number) {
  if (v >= 1_000_000) return `${+(v / 1_000_000).toFixed(2)}M`;
  if (v >= 1_000) return `${+(v / 1_000).toFixed(1)}K`;
  return `${Math.round(v)}`;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

// ─── Component ───
const ApiUsageChart = () => {
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement>(null);

  const [year, setYear] = useState("2025");
  const [period, setPeriod] = useState<Period>("Yearly");
  const [hover, setHover] = useState<number | null>(null);

  const data = useMemo(() => getSeries(year, period), [year, period]);

  const { top, ticks } = useMemo(
    () => niceScale(Math.max(...data.map((d) => d.value))),
    [data]
  );

  const stepX = (PLOT.right - PLOT.left) / (data.length - 1);
  const plotH = PLOT.bottom - PLOT.top;

  const points: Pt[] = useMemo(
    () => data.map((d, i) => [PLOT.left + i * stepX, PLOT.bottom - (d.value / top) * plotH]),
    [data, stepX, top, plotH]
  );

  const line = useMemo(() => smoothPath(points), [points]);
  const area = `${line} L${PLOT.right},${PLOT.bottom} L${PLOT.left},${PLOT.bottom} Z`;
  const minY = Math.min(...points.map((p) => p[1]));

  // Peak is shown by default; hovering moves the tooltip.
  const peakIdx = data.reduce((best, d, i) => (d.value > data[best].value ? i : best), 0);
  const active = hover ?? peakIdx;
  const [px, py] = points[active];
  const current = data[active];
  const previous = active > 0 ? data[active - 1] : null;
  const change = previous ? ((current.value - previous.value) / previous.value) * 100 : null;

  const first = data[0];
  const last = data[data.length - 1];
  const growth = ((last.value - first.value) / first.value) * 100;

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
    const idx = clamp(Math.round((x - PLOT.left) / stepX), 0, data.length - 1);
    setHover(idx);
  };

  const animKey = `${year}-${period}`;

  return (
    <div className="relative aspect-[728/439] w-full overflow-hidden rounded-[14px] border border-[#2c2c2c] bg-[#1b1b1b]">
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
        aria-label={`API usage, ${period.toLowerCase()} view for ${year}. Peak ${formatValue(
          data[peakIdx].value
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

        {/* x labels (active one is highlighted) */}
        {data.map((d, i) => (
          <text
            key={d.label}
            x={points[i][0]}
            y="647"
            textAnchor="middle"
            fill={i === active ? "#d6a06f" : "#7d8a9a"}
            fontSize="13"
            fontWeight="500"
            style={{ fontFamily: "var(--font-jura)", transition: "fill .15s" }}
          >
            {d.label}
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
            {formatValue(current.value)}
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

      {/* Title */}
      <h2 className="absolute left-[25px] top-5 m-0 font-[family-name:var(--font-orbitron)] text-[16px] font-medium leading-[18px] text-[#d9d9d9]">
        API Usages Overview
      </h2>

      {/* Progress summary */}
      <div className="absolute left-[25px] top-[46px] flex items-center gap-2 text-[11px] leading-[14px]">
        <span
          className={`rounded-[4px] px-[6px] py-[2px] font-medium ${
            growth >= 0 ? "bg-[#5fbf7a]/15 text-[#5fbf7a]" : "bg-[#e5675d]/15 text-[#e5675d]"
          }`}
        >
          {growth >= 0 ? "▲" : "▼"} {Math.abs(growth).toFixed(0)}% since {first.label}
        </span>
        <span className="text-[#7b8696]">
          Peak {formatValue(data[peakIdx].value)} · {data[peakIdx].label}
        </span>
      </div>

      {/* Selects */}
      <div className="absolute right-[15px] top-[15px] flex items-center gap-[10px]">
        <div className="relative h-[28px] w-[115px]">
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            aria-label="Year"
            className="h-full w-full cursor-pointer appearance-none rounded-[4px] border-none bg-[#050505] text-center text-[12px] text-white outline-none"
          >
            {YEARS.map((y) => (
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
        <div className="relative h-[28px] w-[108px]">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as Period)}
            aria-label="Period"
            className="h-full w-full cursor-pointer appearance-none rounded-[6px] border border-[#2a2a2a] bg-[#121212] pl-[7px] text-[12px] text-white outline-none"
          >
            {PERIODS.map((p) => (
              <option key={p} value={p}>
                {p}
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