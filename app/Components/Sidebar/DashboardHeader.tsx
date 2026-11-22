// app/Components/Sidebar/DashboardHeader.tsx
"use client";

import React, { useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Poppins } from "next/font/google";
import { FiMenu, FiLogOut, FiUser, FiSearch, FiBell } from "react-icons/fi";
// import { disconnectSocket } from "@/lib/socket";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

// ─── Page titles (only shown when showTitle is true; the design has none) ───
const titles: { path: string; title: string }[] = [
  { path: "/admin/dashboard", title: "Dashboard" },
  { path: "/admin/user-management", title: "User Management" },
  { path: "/admin/system-prompt", title: "System Prompt" },
  { path: "/admin/videos-management", title: "Videos Management" },
  { path: "/admin/wallet", title: "Wallet" },
  { path: "/admin/settings", title: "Settings" },
  { path: "/admin/my-profile", title: "My Profile" },
];

interface DashboardHeaderProps {
  toggleSidebar: () => void;
  showTitle?: boolean;
  hasNotification?: boolean;
}

const DashboardHeader = ({
  toggleSidebar,
  showTitle = false,
  hasNotification = true,
}: DashboardHeaderProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [query, setQuery] = useState("");

  // TODO: replace with real user data from auth/profile API
  const user: { fullName: string; role: string; profileImageUrl: string | null } = {
    fullName: "Admin User",
    role: "Administrator",
    profileImageUrl: null,
  };

  const initials = user.fullName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const currentTitle =
    titles.find((item) => pathname === item.path || pathname.startsWith(item.path + "/"))?.title ??
    "Dashboard";

  const handleLogout = () => {
    // disconnectSocket();

    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("refreshToken");
    sessionStorage.removeItem("user");
    router.push("/");
  };

  return (
    <header
      className={`${poppins.className} sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-[#1c1c1c] bg-[#101010] pl-4 pr-4 md:pl-7 md:pr-7`}
    >
      {/* Left: mobile hamburger + optional page title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Open sidebar"
          className="cursor-pointer border-none bg-transparent p-1 text-white md:hidden"
        >
          <FiMenu size={22} />
        </button>
        {showTitle && (
          <h1 className="m-0 text-[16px] font-medium leading-6 text-white">{currentTitle}</h1>
        )}
      </div>

      {/* Right: search + bell + profile */}
      <div className="flex items-center gap-[15px]">
        {/* Search */}
        <div className="relative hidden h-9 w-[215px] sm:block">
          <FiSearch
            size={14}
            className="pointer-events-none absolute left-[15px] top-1/2 -translate-y-1/2 text-white"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search..."
            aria-label="Search"
            className="h-9 w-full rounded-[8px] border border-[#2a2a2a] bg-[#1a1a1a] pl-[39px] pr-3 text-[12px] text-white outline-none transition placeholder:text-[#5a5a5a] focus:border-[#d6a06f]/60"
          />
        </div>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-9 w-[37px] cursor-pointer items-center justify-center rounded-[8px] border border-[#2a2a2a] bg-[#1a1a1a] p-0 text-[#9a9a9a] transition-colors hover:text-white"
        >
          <FiBell size={16} />
          {hasNotification && (
            <span className="absolute right-[11px] top-[8px] h-[5px] w-[5px] rounded-full bg-[#ff3b6b]" />
          )}
        </button>

        {/* Profile */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="flex cursor-pointer items-center gap-[9px] border-none bg-transparent p-0 text-left"
          >
            {user.profileImageUrl ? (
              <span className="block h-[34px] w-[34px] overflow-hidden rounded-[8px] border border-[#d6a06f]/60">
                <Image
                  src={user.profileImageUrl}
                  alt={user.fullName}
                  width={34}
                  height={34}
                  className="h-full w-full object-cover"
                />
              </span>
            ) : (
              <span className="flex h-[34px] w-[34px] items-center justify-center rounded-[8px] border border-[#d6a06f]/60 bg-[#1c1812] text-[11px] font-semibold text-[#d6a85a]">
                {initials}
              </span>
            )}

            <span className="hidden leading-none sm:block">
              <span className="block text-[12px] font-medium leading-4 text-white">
                {user.fullName}
              </span>
              <span className="mt-[1px] block text-[10px] font-normal leading-[14px] text-[#5a5a5a]">
                {user.role}
              </span>
            </span>
          </button>

          {dropdownOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
              <div className="absolute right-0 top-full z-20 mt-2 w-44 overflow-hidden rounded-[10px] border border-[#2a2a2a] bg-[#161616] py-1 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    router.push("/admin/my-profile");
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 border-none bg-transparent px-3 py-2 text-left text-[12px] text-[#b8b8b8] hover:bg-white/5 hover:text-white"
                >
                  <FiUser size={14} /> My profile
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full cursor-pointer items-center gap-2 border-none bg-transparent px-3 py-2 text-left text-[12px] text-[#b8b8b8] hover:bg-white/5 hover:text-white"
                >
                  <FiLogOut size={14} /> Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;

// // app/Components/Sidebar/DashboardHeader.tsx
// "use client";

// import React, { useState } from "react";
// import Image from "next/image";
// import { usePathname, useRouter } from "next/navigation";
// import { FiMenu, FiLogOut, FiUser } from "react-icons/fi";
// // import { disconnectSocket } from "@/lib/socket";

// // ─── Sidebar-er path onujayi header title ───
// const titles: { path: string; title: string }[] = [
//   { path: "/admin/dashboard", title: "Dashboard" },
//   { path: "/admin/properties", title: "Properties" },
//   { path: "/admin/buildings-floors", title: "Buildings / Floors" },
//   { path: "/admin/units", title: "Units" },
//   { path: "/admin/tenants/add", title: "Add Tenant" },
//   { path: "/admin/tenants", title: "Tenants" },
//   { path: "/admin/drivers/add", title: "Add Driver" },
//   { path: "/admin/drivers", title: "Drivers" },
//   { path: "/admin/routes-assignments", title: "Routes / Assignments" },
//   { path: "/admin/schedules", title: "Schedules" },
//   { path: "/admin/late-pickups", title: "Late Pickups" },
//   { path: "/admin/payments", title: "Payments" },
//   { path: "/admin/issues", title: "Issues" },
//   { path: "/admin/reports", title: "Reports & Analytics" },
//   { path: "/admin/settings", title: "Settings" },
//   { path: "/admin/my-profile", title: "My Profile" },
// ];

// interface DashboardHeaderProps {
//   toggleSidebar: () => void;
// }

// const DashboardHeader = ({ toggleSidebar }: DashboardHeaderProps) => {
//   const router = useRouter();
//   const pathname = usePathname();
//   const [dropdownOpen, setDropdownOpen] = useState(false);

//   // TODO: replace with real user data from auth/profile API
//   const user: { fullName: string; profileImageUrl: string | null } = {
//     fullName: "John",
//     profileImageUrl: null,
//   };

//   const currentTitle =
//     titles.find(
//       (item) => pathname === item.path || pathname.startsWith(item.path + "/")
//     )?.title ?? "Dashboard";

//   const handleLogout = () => {
//     // Close the socket connection before clearing the token
//     // disconnectSocket();
//     // tnmoy

//     localStorage.removeItem("token");
//     localStorage.removeItem("refreshToken");
//     localStorage.removeItem("user");
//     sessionStorage.removeItem("token");
//     sessionStorage.removeItem("refreshToken");
//     sessionStorage.removeItem("user");
//     router.push("/");
//   };

//   return (
//     <header className="sticky top-0 z-20 flex h-[61px] w-full items-center justify-between bg-[#fafafa] pl-4 pr-4 font-sans md:pl-7 md:pr-[26px]">
//       {/* Left: mobile hamburger + page title */}
//       <div className="flex items-center gap-3">
//         <button
//           type="button"
//           onClick={toggleSidebar}
//           aria-label="Open sidebar"
//           className="cursor-pointer border-none bg-transparent p-1 text-[#1a1a1a] md:hidden"
//         >
//           <FiMenu size={22} />
//         </button>
//         <h1 className="m-0 text-[20px] font-bold leading-[24px] text-[#1a1a1a]">
//           {currentTitle}
//         </h1>
//       </div>

//       {/* Right: name + avatar */}
//       <div className="relative">
//         <button
//           type="button"
//           onClick={() => setDropdownOpen((prev) => !prev)}
//           className="flex cursor-pointer items-center gap-[11px] border-none bg-transparent p-0"
//         >
//           <span className="text-[13px] font-normal leading-[16px] text-[#1a1a1a]">
//             {user.fullName}
//           </span>

//           {user.profileImageUrl ? (
//             <span className="h-7 w-7 overflow-hidden rounded-full">
//               <Image
//                 src={user.profileImageUrl}
//                 alt={user.fullName}
//                 width={28}
//                 height={28}
//                 className="h-full w-full object-cover"
//               />
//             </span>
//           ) : (
//             <span className="block h-7 w-7 rounded-full bg-[#d4d4d4]" />
//           )}
//         </button>

//         {dropdownOpen && (
//           <>
//             <div
//               className="fixed inset-0 z-10"
//               onClick={() => setDropdownOpen(false)}
//             />
//             <div className="absolute right-0 z-20 mt-2 w-44 overflow-hidden rounded-[10px] border border-[#e2e2e2] bg-white py-1 shadow-[0_10px_30px_rgba(0,0,0,0.1)]">
//               <button
//                 type="button"
//                 onClick={() => {
//                   setDropdownOpen(false);
//                   router.push("/admin/my-profile");
//                 }}
//                 className="flex w-full cursor-pointer items-center gap-2 border-none bg-transparent px-3 py-2 text-left text-[13px] text-[#666] hover:bg-[#f4f4f4] hover:text-[#1a1a1a]"
//               >
//                 <FiUser size={14} /> My profile
//               </button>
//               <button
//                 type="button"
//                 onClick={handleLogout}
//                 className="flex w-full cursor-pointer items-center gap-2 border-none bg-transparent px-3 py-2 text-left text-[13px] text-[#666] hover:bg-[#f4f4f4] hover:text-[#1a1a1a]"
//               >
//                 <FiLogOut size={14} /> Logout
//               </button>
//             </div>
//           </>
//         )}
//       </div>
//     </header>
//   );
// };

// export default DashboardHeader;