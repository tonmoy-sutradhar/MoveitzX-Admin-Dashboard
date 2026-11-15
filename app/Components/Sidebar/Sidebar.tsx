// app/Components/Sidebar/Sidebar.tsx
"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { IconType } from "react-icons";
import { RxCross1, RxDashboard } from "react-icons/rx";
import {
  FiHome,
  FiLayers,
  FiUsers,
  FiTruck,
  FiCalendar,
  FiClock,
  FiCreditCard,
  FiAlertCircle,
  FiBarChart2,
  FiSettings,
  FiLogOut,
} from "react-icons/fi";
import { LuRoute } from "react-icons/lu";
import logo from "../../assets/Logo/logo.png"; // <- apnar logo path
// import { disconnectSocket } from "@/lib/socket"; // <- apnar existing import path

// ─── Types ───
interface NavItem {
  path: string;
  name: string;
  icon: IconType;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

interface SidebarProps {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

interface SidebarContentProps {
  onLogout: () => void;
  onItemClick?: () => void;
}

// ─── Admin sidebar config ───
const adminSections: NavSection[] = [
  {
    title: "Overview",
    items: [{ path: "/admin/dashboard", name: "Dashboard", icon: RxDashboard }],
  },
  {
    title: "Property Management",
    items: [
      { path: "/admin/Properties", name: "Properties", icon: FiHome },
      { path: "/admin/buildings-floors", name: "Buildings / Floors", icon: FiLayers },
      
    ],
  },
  {
    title: "Operations",
    items: [
      { path: "/admin/tenants", name: "Tenants", icon: FiUsers },
      { path: "/admin/drivers", name: "Drivers", icon: FiTruck },
      { path: "/admin/routes-assignments", name: "Routes / Assignments", icon: LuRoute },
      { path: "/admin/schedules", name: "Schedules", icon: FiCalendar },
    ],
  },
  {
    title: "Requests & Billing",
    items: [
      { path: "/admin/late-pickups", name: "Late Pickups", icon: FiClock },
      { path: "/admin/payments", name: "Payments", icon: FiCreditCard },
    ],
  },
  {
    title: "Monitoring",
    items: [
      { path: "/admin/issues", name: "Issues", icon: FiAlertCircle },
      { path: "/admin/reports", name: "Reports", icon: FiBarChart2 },
    ],
  },
  {
    title: "System",
    items: [{ path: "/admin/settings", name: "Settings", icon: FiSettings }],
  },
];

// ─── Nav List ───
const NavList = ({ onItemClick }: { onItemClick?: () => void }) => {
  const pathname = usePathname();

  return (
    <div className="flex flex-col gap-[15px] pt-3">
      {adminSections.map((section) => (
        <div key={section.title}>
          <p className="mb-[7px] h-[14px] pl-[26px] text-[11px] font-bold uppercase leading-[14px] tracking-[0.02em] text-[#666]">
            {section.title}
          </p>

          <ul className="m-0 flex list-none flex-col gap-[3px] p-0">
            {section.items.map((item) => {
              const active =
                pathname === item.path || pathname.startsWith(item.path + "/");
              const Icon = item.icon;

              return (
                <li key={item.path}>
                  <Link
                    href={item.path}
                    onClick={onItemClick}
                    className={`flex h-9 items-center gap-3 pl-[26px] pr-3 text-[15px] no-underline transition-colors duration-150 ${
                      active
                        ? "bg-[#e8f1ff] font-semibold text-[#2b7fff]"
                        : "font-normal text-[#666] hover:bg-black/5"
                    }`}
                  >
                    <Icon size={18} className="shrink-0" />
                    <span className="flex-1 truncate">{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
};

// ─── Sidebar Inner Content ───
const SidebarContent = ({ onLogout, onItemClick }: SidebarContentProps) => (
  <div className="flex h-full flex-col bg-[#fafafa]">
    {/* Logo */}
    <div className="pl-[74px] pt-[15px]">
      <Link href="/admin/dashboard" onClick={onItemClick} className="block">
        <Image
          src={logo}
          alt="Junk Removal"
          priority
          className="h-[45px] w-auto object-contain"
        />
      </Link>
    </div>

    {/* Navigation */}
    <nav className="flex-1 overflow-y-auto pb-4">
      <NavList onItemClick={onItemClick} />
    </nav>

    {/* Footer: logout (design-e nai, chaile niche footer div ta delete korben) */}
    <div className="border-t border-[#e5e5e5] py-4 pl-[26px]">
      <button
        type="button"
        onClick={onLogout}
        className="flex cursor-pointer items-center gap-3 border-none bg-transparent p-0 text-[15px] font-normal text-[#666] transition-colors hover:text-[#1a1a1a]"
      >
        <FiLogOut size={18} className="shrink-0" />
        <span>Logout</span>
      </button>
    </div>
  </div>
);

// ─── Main Sidebar ───
const Sidebar = ({ isSidebarOpen, toggleSidebar }: SidebarProps) => {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);

  const handleLogout = () => {
    // Close the socket connection before clearing the token
    // disconnectSocket();

    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("refreshToken");
    sessionStorage.removeItem("user");

    setShowModal(false);
    router.push("/");
  };

  return (
    <>
      {/* ── Desktop Sidebar ── */}
      <aside className="fixed bottom-0 left-0 top-0 z-30 hidden w-[262px] overflow-hidden border-r border-[#e5e5e5] bg-[#fafafa] font-sans md:flex md:flex-col">
        <SidebarContent onLogout={() => setShowModal(true)} />
      </aside>

      {/* ── Mobile Backdrop ── */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-[39] bg-black/40 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* ── Mobile Sidebar ── */}
      <aside
        className={`fixed left-0 top-0 z-40 flex h-screen w-[262px] flex-col overflow-hidden border-r border-[#e5e5e5] bg-[#fafafa] font-sans transition-transform duration-[280ms] ease-[cubic-bezier(.4,0,.2,1)] md:hidden ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Close sidebar"
          className="absolute right-3 top-3 z-10 flex cursor-pointer items-center justify-center rounded-md border-none bg-black/5 p-[6px] text-[#666] transition-colors hover:bg-black/10"
        >
          <RxCross1 size={14} />
        </button>
        <SidebarContent
          onItemClick={toggleSidebar}
          onLogout={() => {
            setShowModal(true);
            toggleSidebar();
          }}
        />
      </aside>

      {/* ── Logout Confirmation Modal ── */}
      {showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4">
          <div className="w-[340px] rounded-[24px] border border-[#e2e2e2] bg-white px-7 py-7 shadow-[0_20px_60px_rgba(0,0,0,0.15)]">
            <h3 className="mb-2 text-[18px] font-bold text-[#1a1a1a]">
              Confirm Sign Out
            </h3>
            <p className="mb-6 text-[13px] text-[#777]">
              Are you sure you want to sign out?
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="h-8 cursor-pointer rounded-lg border border-[#cfcfcf] bg-white px-5 text-[13px] font-bold text-[#666] transition-colors hover:bg-[#f4f4f4]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="h-8 cursor-pointer rounded-lg border-none bg-[#2b7fff] px-5 text-[13px] font-bold text-white transition-colors hover:bg-[#1f6fee]"
              >
                Yes, Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;