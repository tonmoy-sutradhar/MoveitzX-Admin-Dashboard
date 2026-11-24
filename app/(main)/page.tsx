// app/(main)/page.tsx
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Orbitron, Jura } from "next/font/google";
import {
  FiArrowRight,
  FiCheck,
  FiCreditCard,
  FiFileText,
  FiUsers,
} from "react-icons/fi";
import { LuMonitorPlay } from "react-icons/lu";

import logo from "../assets/Logo/logo.png";
import bg from "../assets/Logo/Admin dashboard background.png";
import { smoothPath, type Pt } from "../Components/Dashboard/smoothPath";

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-orbitron",
});

const jura = Jura({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jura",
});

// ─── Routes (change these if your routes differ) ───
const LOGIN_HREF = "/login";
const DASHBOARD_HREF = "/admin/dashboard";

// ─── Content ───
const highlights = ["Role-based admin access", "Real-time usage analytics", "Secure sign-in & recovery"];

const features = [
  {
    title: "User Management",
    desc: "Search, review and activate vehicle-owner accounts in a few clicks.",
    icon: FiUsers,
  },
  {
    title: "System Prompt",
    desc: "Edit the AI prompt that powers results and keep integrations in sync.",
    icon: FiFileText,
  },
  {
    title: "Videos Management",
    desc: "Upload videos or add links, with thumbnails and categories.",
    icon: LuMonitorPlay,
  },
  {
    title: "Wallet",
    desc: "Track total and monthly earnings and manage subscription plans.",
    icon: FiCreditCard,
  },
];

const previewStats = [
  { label: "Total Users", value: "24,582" },
  { label: "API Requests", value: "24,582" },
  { label: "Earnings", value: "24,582" },
];

// Mini chart (viewBox 460 x 170)
const chartPts: Pt[] = [
  [0, 118], [58, 70], [118, 124], [200, 28], [262, 78], [322, 88], [392, 50], [460, 22],
];
const chartLine = smoothPath(chartPts);
const chartArea = `${chartLine} L460,170 L0,170 Z`;

const Page = () => {
  const year = new Date().getFullYear();

  return (
    <div
      className={`${orbitron.variable} ${jura.variable} relative min-h-screen overflow-hidden bg-[#0a0a0a] font-[family-name:var(--font-jura)] text-white`}
    >
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        @keyframes floatY { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        @keyframes glow { 0%, 100% { opacity: .55; } 50% { opacity: .9; } }
        @keyframes draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        .fade-up { opacity: 0; animation: fadeUp .7s cubic-bezier(.2,.7,.2,1) forwards; }
        .float-a { animation: floatY 6s ease-in-out infinite; }
        .float-b { animation: floatY 7s ease-in-out -2s infinite; }
        .glow { animation: glow 5s ease-in-out infinite; }
        .draw { stroke-dasharray: 1; animation: draw 1.6s .5s ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .fade-up { opacity: 1; animation: none; }
          .float-a, .float-b, .glow { animation: none; }
          .draw { animation: none; stroke-dasharray: none; }
        }
      `}</style>

      {/* ── Background layers ── */}
      <Image
        src={bg}
        alt=""
        fill
        priority
        placeholder="blur"
        sizes="100vw"
        className="object-cover opacity-[0.22]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_82%_8%,rgba(214,160,111,0.20),transparent_70%),radial-gradient(50%_40%_at_8%_90%,rgba(162,112,74,0.14),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage: "radial-gradient(ellipse at 50% 25%, #000 25%, transparent 72%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 25%, #000 25%, transparent 72%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[260px] bg-gradient-to-t from-[#0a0a0a] to-transparent"
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* ── Top bar ── */}
        <header className="border-b border-[#1c1c1c] bg-[#0a0a0a]/60 backdrop-blur-md">
          <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between px-6 md:px-12">
            <Link href="/" className="block" aria-label="MoveitZ X home">
              <Image src={logo} alt="MoveitZ X" priority className="h-[44px] w-auto object-contain" />
            </Link>

            <nav className="flex items-center gap-3">
              <Link
                href={LOGIN_HREF}
                className="inline-flex h-[36px] items-center rounded-[8px] border border-[#2a2a2a] bg-[#161616] px-4 text-[12px] font-medium text-[#d0d0d0] no-underline transition-colors hover:border-[#d6a06f]/50 hover:text-white"
              >
                Sign In
              </Link>
            </nav>
          </div>
        </header>

        {/* ── Hero ── */}
        <main className="mx-auto w-full max-w-[1200px] flex-1 px-6 pb-20 pt-14 md:px-12 md:pt-[72px]">
          <section className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
            {/* Copy */}
            <div>
              <span
                className="fade-up inline-flex h-[28px] items-center gap-2 rounded-full border border-[#d6a06f]/40 bg-[#2a2218] px-3 text-[11px] font-medium text-[#d6a06f]"
                style={{ animationDelay: "0ms" }}
              >
                <span className="glow h-[6px] w-[6px] rounded-full bg-[#d6a06f]" />
                Admin Console · Velocity
              </span>

              <h1
                className="fade-up m-0 mt-5 font-[family-name:var(--font-orbitron)] text-[40px] font-bold leading-[1.08] tracking-[0.5px] sm:text-[52px] lg:text-[58px]"
                style={{ animationDelay: "90ms" }}
              >
                <span className="block text-white">MoveitZX</span>
                <span className="block bg-gradient-to-r from-[#f2cba3] via-[#d6a06f] to-[#a2704a] bg-clip-text text-transparent">
                  Admin Dashboard
                </span>
              </h1>

              <p
                className="fade-up m-0 mt-5 max-w-[470px] text-[15px] leading-[24px] text-[#9a9a9a]"
                style={{ animationDelay: "180ms" }}
              >
                Manage users, system prompts, videos and earnings from one secure workspace, built to
                keep the Velocity platform running smoothly.
              </p>

              <div
                className="fade-up mt-8 flex flex-wrap items-center gap-3"
                style={{ animationDelay: "270ms" }}
              >
                <Link
                  href={LOGIN_HREF}
                  className="group inline-flex h-[46px] items-center gap-2 rounded-[10px] bg-gradient-to-br from-[#f2cba3] via-[#cf9d73] to-[#a2704a] px-6 text-[13px] font-semibold text-white no-underline shadow-[0_10px_30px_rgba(214,160,111,0.25)] transition hover:brightness-110"
                >
                  Admin Sign In
                  <FiArrowRight size={16} className="transition-transform group-hover:translate-x-[3px]" />
                </Link>
                <Link
                  href={DASHBOARD_HREF}
                  className="inline-flex h-[46px] items-center rounded-[10px] border border-[#2a2a2a] bg-[#161616]/80 px-6 text-[13px] font-medium text-[#d0d0d0] no-underline transition-colors hover:border-[#d6a06f]/50 hover:text-white"
                >
                  Open Dashboard
                </Link>
              </div>

              <ul
                className="fade-up m-0 mt-8 flex list-none flex-wrap gap-x-6 gap-y-3 p-0"
                style={{ animationDelay: "360ms" }}
              >
                {highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2 text-[12px] text-[#8a8a8a]">
                    <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full border border-[#d6a06f]/40 bg-[#2a2218] text-[#d6a06f]">
                      <FiCheck size={11} />
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
            </div>

            {/* Dashboard preview */}
            <div className="fade-up relative mx-auto w-full max-w-[540px]" style={{ animationDelay: "200ms" }}>
              {/* floating growth chip */}
              <div className="float-a absolute -top-4 right-6 z-20 flex items-center gap-2 rounded-[10px] border border-[#2a2a2a] bg-[#161616]/95 px-3 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur">
                <span className="rounded-[4px] bg-[#5fbf7a]/15 px-[6px] py-[2px] text-[11px] font-semibold text-[#5fbf7a]">
                  ▲ 128%
                </span>
                <span className="text-[11px] text-[#8a8a8a]">since Jan</span>
              </div>

              <div className="rounded-[20px] border border-[#d6a06f]/25 bg-[#131313]/85 p-5 shadow-[0_30px_80px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(214,160,111,0.15)] backdrop-blur-md">
                {/* window bar */}
                <div className="mb-4 flex items-center justify-between">
                  <p className="m-0 font-[family-name:var(--font-orbitron)] text-[12px] font-medium text-[#d9d9d9]">
                    API Usages Overview
                  </p>
                  <span className="rounded-[6px] border border-[#2a2a2a] bg-[#121212] px-2 py-[3px] text-[10px] text-[#9a9a9a]">
                    Yearly
                  </span>
                </div>

                {/* stat tiles */}
                <div className="grid grid-cols-3 gap-2">
                  {previewStats.map((s) => (
                    <div
                      key={s.label}
                      className="rounded-[10px] border border-[#3a3329] bg-gradient-to-br from-[#221e18] to-[#171717] px-3 py-[10px]"
                    >
                      <p className="m-0 text-[9px] leading-3 text-[#d6a06f]">{s.label}</p>
                      <p className="m-0 mt-1 font-[family-name:var(--font-orbitron)] text-[14px] font-bold leading-5 text-white">
                        {s.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* chart */}
                <div className="mt-4 rounded-[12px] border border-[#2c2c2c] bg-[#1b1b1b] p-3">
                  <svg viewBox="0 0 460 170" className="block h-auto w-full" role="img" aria-label="Sample usage chart">
                    <defs>
                      <linearGradient id="homeArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#704c00" stopOpacity="0.95" />
                        <stop offset="1" stopColor="#704c00" stopOpacity="0" />
                      </linearGradient>
                      <linearGradient id="homeLine" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0" stopColor="#c9a883" />
                        <stop offset="0.5" stopColor="#a77f5c" />
                        <stop offset="1" stopColor="#85583a" />
                      </linearGradient>
                    </defs>

                    {[40, 80, 120, 160].map((y) => (
                      <line
                        key={y}
                        x1="0"
                        x2="460"
                        y1={y}
                        y2={y}
                        stroke="#a8a8a8"
                        strokeOpacity="0.5"
                        strokeWidth="1.2"
                        strokeDasharray="0.1 4.5"
                        strokeLinecap="round"
                      />
                    ))}

                    <path d={chartArea} fill="url(#homeArea)" />
                    <path
                      className="draw"
                      d={chartLine}
                      pathLength={1}
                      fill="none"
                      stroke="url(#homeLine)"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />

                    <line x1="200" x2="200" y1="28" y2="170" stroke="#d6a06f" strokeOpacity="0.4" strokeDasharray="3 4" />
                    <circle cx="200" cy="28" r="8" fill="#d6a06f" fillOpacity="0.18" />
                    <circle cx="200" cy="28" r="4" fill="#1b1b1b" stroke="#d6a06f" strokeWidth="2" />
                  </svg>
                </div>
              </div>

              {/* floating activity card */}
              <div className="float-b absolute -bottom-6 -left-4 z-20 hidden w-[210px] items-center gap-3 rounded-[12px] border border-[#2a2a2a] bg-[#161616]/95 p-3 shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur sm:flex">
                <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[8px] bg-white">
                  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                    <defs>
                      <linearGradient id="homeGem" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#4285f4" />
                        <stop offset="0.6" stopColor="#9b72cb" />
                        <stop offset="1" stopColor="#d96570" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M12 0C12 6.6 17.4 12 24 12C17.4 12 12 17.4 12 24C12 17.4 6.6 12 0 12C6.6 12 12 6.6 12 0Z"
                      fill="url(#homeGem)"
                    />
                  </svg>
                </span>
                <span>
                  <span className="block text-[9px] uppercase tracking-[0.6px] text-[#7b8696]">Integrated AI</span>
                  <span className="block font-[family-name:var(--font-orbitron)] text-[12px] font-medium text-[#d0d0d0]">
                    Gemini AI
                  </span>
                </span>
              </div>
            </div>
          </section>

          {/* ── Features ── */}
          <section className="mt-24">
            <div className="text-center">
              <p className="m-0 text-[11px] font-semibold uppercase tracking-[2px] text-[#d6a06f]">
                Everything in one place
              </p>
              <h2 className="m-0 mt-3 font-[family-name:var(--font-orbitron)] text-[24px] font-semibold leading-[32px] text-white md:text-[28px]">
                Built for running Velocity
              </h2>
            </div>

            <ul className="m-0 mt-10 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((f) => {
                const Icon = f.icon;
                return (
                  <li
                    key={f.title}
                    className="group rounded-[14px] border border-[#2a2a2a] bg-[#161616]/80 p-5 backdrop-blur transition-all duration-200 hover:-translate-y-1 hover:border-[#d6a06f]/40 hover:bg-[#1a1a1a]"
                  >
                    <span className="flex h-[46px] w-[46px] items-center justify-center rounded-[12px] border border-[#5c4a35] bg-[#2b2620] text-[#d6a06f] transition-colors group-hover:border-[#d6a06f]/70">
                      <Icon size={20} />
                    </span>
                    <h3 className="m-0 mt-4 font-[family-name:var(--font-orbitron)] text-[14px] font-semibold leading-5 text-white">
                      {f.title}
                    </h3>
                    <p className="m-0 mt-2 text-[12px] leading-[19px] text-[#8a8a8a]">{f.desc}</p>
                  </li>
                );
              })}
            </ul>
          </section>
        </main>

        {/* ── Footer ── */}
        <footer className="border-t border-[#1c1c1c]">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-6 py-5 text-[11px] text-[#5a5a5a] md:px-12">
            <p className="m-0">© {year} MoveitZ X · Powered by MotionHive</p>
            <Link href={LOGIN_HREF} className="text-[#8a8a8a] no-underline transition-colors hover:text-[#d6a06f]">
              Admin Sign In
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Page;

// import React from 'react'

// const page = () => {
//   return (
//     <div>
//       <h1 className='text-6xl font-bold text-blue-500'>MoveitZX Admin Dashboard</h1>
//     </div>
//   )
// }

// export default page
