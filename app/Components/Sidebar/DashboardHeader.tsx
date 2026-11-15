// app/Components/Sidebar/DashboardHeader.tsx
"use client";

import React, { useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { FiMenu, FiLogOut, FiUser } from "react-icons/fi";
// import { disconnectSocket } from "@/lib/socket";

// ─── Sidebar-er path onujayi header title ───
const titles: { path: string; title: string }[] = [
  { path: "/admin/dashboard", title: "Dashboard" },
  { path: "/admin/properties", title: "Properties" },
  { path: "/admin/buildings-floors", title: "Buildings / Floors" },
  { path: "/admin/units", title: "Units" },
  { path: "/admin/tenants/add", title: "Add Tenant" },
  { path: "/admin/tenants", title: "Tenants" },
  { path: "/admin/drivers/add", title: "Add Driver" },
  { path: "/admin/drivers", title: "Drivers" },
  { path: "/admin/routes-assignments", title: "Routes / Assignments" },
  { path: "/admin/schedules", title: "Schedules" },
  { path: "/admin/late-pickups", title: "Late Pickups" },
  { path: "/admin/payments", title: "Payments" },
  { path: "/admin/issues", title: "Issues" },
  { path: "/admin/reports", title: "Reports & Analytics" },
  { path: "/admin/settings", title: "Settings" },
  { path: "/admin/my-profile", title: "My Profile" },
];

interface DashboardHeaderProps {
  toggleSidebar: () => void;
}

const DashboardHeader = ({ toggleSidebar }: DashboardHeaderProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // TODO: replace with real user data from auth/profile API
  const user: { fullName: string; profileImageUrl: string | null } = {
    fullName: "John",
    profileImageUrl: null,
  };

  const currentTitle =
    titles.find(
      (item) => pathname === item.path || pathname.startsWith(item.path + "/")
    )?.title ?? "Dashboard";

  const handleLogout = () => {
    // Close the socket connection before clearing the token
    // disconnectSocket();
    // tnmoy

    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("refreshToken");
    sessionStorage.removeItem("user");
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-20 flex h-[61px] w-full items-center justify-between bg-[#fafafa] pl-4 pr-4 font-sans md:pl-7 md:pr-[26px]">
      {/* Left: mobile hamburger + page title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Open sidebar"
          className="cursor-pointer border-none bg-transparent p-1 text-[#1a1a1a] md:hidden"
        >
          <FiMenu size={22} />
        </button>
        <h1 className="m-0 text-[20px] font-bold leading-[24px] text-[#1a1a1a]">
          {currentTitle}
        </h1>
      </div>

      {/* Right: name + avatar */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setDropdownOpen((prev) => !prev)}
          className="flex cursor-pointer items-center gap-[11px] border-none bg-transparent p-0"
        >
          <span className="text-[13px] font-normal leading-[16px] text-[#1a1a1a]">
            {user.fullName}
          </span>

          {user.profileImageUrl ? (
            <span className="h-7 w-7 overflow-hidden rounded-full">
              <Image
                src={user.profileImageUrl}
                alt={user.fullName}
                width={28}
                height={28}
                className="h-full w-full object-cover"
              />
            </span>
          ) : (
            <span className="block h-7 w-7 rounded-full bg-[#d4d4d4]" />
          )}
        </button>

        {dropdownOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setDropdownOpen(false)}
            />
            <div className="absolute right-0 z-20 mt-2 w-44 overflow-hidden rounded-[10px] border border-[#e2e2e2] bg-white py-1 shadow-[0_10px_30px_rgba(0,0,0,0.1)]">
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  router.push("/admin/my-profile");
                }}
                className="flex w-full cursor-pointer items-center gap-2 border-none bg-transparent px-3 py-2 text-left text-[13px] text-[#666] hover:bg-[#f4f4f4] hover:text-[#1a1a1a]"
              >
                <FiUser size={14} /> My profile
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full cursor-pointer items-center gap-2 border-none bg-transparent px-3 py-2 text-left text-[13px] text-[#666] hover:bg-[#f4f4f4] hover:text-[#1a1a1a]"
              >
                <FiLogOut size={14} /> Logout
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
};

export default DashboardHeader;