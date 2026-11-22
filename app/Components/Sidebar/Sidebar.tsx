// app/Components/Sidebar/Sidebar.tsx
"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Jura } from "next/font/google";
import type { IconType } from "react-icons";
import { RxCross1 } from "react-icons/rx";
import { FiUsers, FiFileText, FiCreditCard, FiSettings, FiLogOut } from "react-icons/fi";
import { LuLayoutGrid, LuMonitorPlay } from "react-icons/lu";
import logo from "../../assets/Logo/logo.png";
// import { disconnectSocket } from "@/lib/socket"; // <- your existing import path

const jura = Jura({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

// ─── Types ───
interface NavItem {
  path: string;
  name: string;
  icon: IconType;
}

interface SidebarProps {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  userName?: string;
  userRole?: string;
}

interface SidebarContentProps {
  onLogout: () => void;
  onItemClick?: () => void;
  userName: string;
  userRole: string;
}

// ─── Admin pages ───
const navItems: NavItem[] = [
  { path: "/admin/dashboard", name: "Dashboard", icon: LuLayoutGrid },
  { path: "/admin/user-management", name: "User Management", icon: FiUsers },
  { path: "/admin/system-prompt", name: "System Prompt", icon: FiFileText },
  { path: "/admin/videos-management", name: "Videos Management", icon: LuMonitorPlay },
  { path: "/admin/wallet", name: "Wallet", icon: FiCreditCard },
  { path: "/admin/settings", name: "Settings", icon: FiSettings },
];

// ─── Nav List ───
const NavList = ({ onItemClick }: { onItemClick?: () => void }) => {
  const pathname = usePathname();

  return (
    <ul className="m-0 flex list-none flex-col gap-[12px] p-0">
      {navItems.map((item) => {
        const active = pathname === item.path || pathname.startsWith(item.path + "/");
        const Icon = item.icon;

        return (
          <li key={item.path}>
            <Link
              href={item.path}
              onClick={onItemClick}
              className={`flex h-[38px] items-center gap-[10px] rounded-[10px] pl-[15px] pr-3 text-[14px] font-normal leading-none no-underline transition-colors duration-150 ${
                active
                  ? "bg-[#d6a06f] text-white"
                  : "text-[#b8b8b8] hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={17} className="shrink-0" />
              <span className="flex-1 truncate">{item.name}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

// ─── Sidebar Inner Content ───
const SidebarContent = ({ onLogout, onItemClick, userName, userRole }: SidebarContentProps) => {
  const initials = userName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-full flex-col bg-[#0a0a0a]">
      {/* Logo */}
      <div className="flex h-[156px] shrink-0 items-start justify-center border-b border-[#1c1c1c] pt-[56px]">
        <Link href="/admin/dashboard" onClick={onItemClick} className="block">
          <Image src={logo} alt="MoveitZ X" priority className="h-[100px] w-auto object-contain" />
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-[11px] pt-[11px]">
        <NavList onItemClick={onItemClick} />
      </nav>

      {/* Footer */}
      <div className="shrink-0 border-t border-[#1c1c1c]">
        <button
          type="button"
          onClick={onLogout}
          className="flex h-[50px] w-full cursor-pointer items-center gap-[10px] border-none bg-transparent pl-[26px] text-[14px] font-normal text-[#6b6b6b] transition-colors hover:text-white"
        >
          <FiLogOut size={17} className="shrink-0" />
          <span>Logout</span>
        </button>

        {/* Profile card */}
        <div className="mx-[11px] mb-3 mt-1 flex h-[52px] items-center gap-[10px] rounded-[12px] bg-[#161616] pl-[12px]">
          <div className="flex h-[33px] w-[33px] shrink-0 items-center justify-center rounded-[10px] border border-[#d6a06f]/60 bg-[#2a2218] text-[11px] font-semibold text-[#d6a06f]">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="m-0 truncate text-[14px] font-medium leading-[18px] text-white">{userName}</p>
            <p className="m-0 truncate text-[11px] font-normal leading-[14px] text-[#d6a06f]">{userRole}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Main Sidebar ───
const Sidebar = ({
  isSidebarOpen,
  toggleSidebar,
  userName = "Admin User",
  userRole = "Super Admin",
}: SidebarProps) => {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);

  const handleLogout = () => {
    // disconnectSocket();

    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("refreshToken");
    sessionStorage.removeItem("user");

    setShowModal(false);
    router.push("/admin/login");
  };

  return (
    <>
      {/* ── Desktop Sidebar (262px = matches the layout's md:ml-[262px]) ── */}
      <aside
        className={`${jura.className} fixed bottom-0 left-0 top-0 z-30 hidden w-[262px] overflow-hidden border-r border-[#1c1c1c] bg-[#0a0a0a] md:flex md:flex-col`}
      >
        <SidebarContent onLogout={() => setShowModal(true)} userName={userName} userRole={userRole} />
      </aside>

      {/* ── Mobile Backdrop ── */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-[39] bg-black/60 md:hidden" onClick={toggleSidebar} />
      )}

      {/* ── Mobile Sidebar ── */}
      <aside
        className={`${jura.className} fixed left-0 top-0 z-40 flex h-screen w-[262px] flex-col overflow-hidden border-r border-[#1c1c1c] bg-[#0a0a0a] transition-transform duration-[280ms] ease-[cubic-bezier(.4,0,.2,1)] md:hidden ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Close sidebar"
          className="absolute right-2 top-2 z-10 flex cursor-pointer items-center justify-center rounded-md border-none bg-white/5 p-[6px] text-[#b8b8b8] transition-colors hover:bg-white/10"
        >
          <RxCross1 size={12} />
        </button>
        <SidebarContent
          onItemClick={toggleSidebar}
          onLogout={() => {
            setShowModal(true);
            toggleSidebar();
          }}
          userName={userName}
          userRole={userRole}
        />
      </aside>

      {/* ── Logout Confirmation Modal ── */}
      {showModal && (
        <div
          className={`${jura.className} fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4`}
        >
          <div className="w-[340px] rounded-[24px] border border-[#d6a06f]/40 bg-[#09090a] px-7 py-7 shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
            <h3 className="mb-2 text-[18px] font-medium text-white">Confirm Sign Out</h3>
            <p className="mb-6 text-[13px] text-[#8a8a8a]">Are you sure you want to sign out?</p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="h-[38px] cursor-pointer rounded-[8px] border border-[#2a2a2e] bg-[#1f1f23] px-5 text-[13px] font-medium text-[#b8b8b8] transition-colors hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="h-[38px] cursor-pointer rounded-[8px] border-none bg-gradient-to-br from-[#f2cba3] via-[#cf9d73] to-[#a2704a] px-5 text-[13px] font-medium text-white transition hover:brightness-110"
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


// // app/Components/Sidebar/Sidebar.tsx
// "use client";

// import React, { useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import { Inter } from "next/font/google";
// import type { IconType } from "react-icons";
// import { RxCross1, RxDashboard } from "react-icons/rx";
// import { FiHome, FiCreditCard, FiSettings, FiLogOut } from "react-icons/fi";
// import { LuPartyPopper, LuUsers, LuSquarePlay } from "react-icons/lu";

// // If "@/" alias doesn't work in your project, use a relative path instead,
// // e.g. "../../assets/image/jazz logo.png"
// // import logo from "@/app/assets/image/jazz logo.png";
// import logo from "../../assets/Logo/logo.png";
// // import { disconnectSocket } from "@/lib/socket"; // <- your existing import path

// const inter = Inter({
//   subsets: ["latin"],
//   weight: ["400", "500", "600"],
// });

// // ─── Types ───
// interface NavItem {
//   path: string;
//   name: string;
//   icon: IconType;
// }

// interface SidebarProps {
//   isSidebarOpen: boolean;
//   toggleSidebar: () => void;
//   userName?: string;
//   userRole?: string;
// }

// interface SidebarContentProps {
//   onLogout: () => void;
//   onItemClick?: () => void;
//   userName: string;
//   userRole: string;
// }

// // ─── Admin nav config ───
// const navItems: NavItem[] = [
//   { path: "/admin/dashboard", name: "Dashboard", icon: RxDashboard },
//   { path: "/admin/event-management", name: "Event Management", icon: LuPartyPopper },
//   { path: "/admin/user-management", name: "User Management", icon: LuUsers },
//   { path: "/admin/organizer-management", name: "Organizer Management", icon: FiHome },
//   { path: "/admin/videos-link", name: "Videos Link", icon: LuSquarePlay },
//   { path: "/admin/wallet", name: "Wallet", icon: FiCreditCard },
//   { path: "/admin/settings", name: "Settings", icon: FiSettings },
// ];

// // ─── Nav List ───
// const NavList = ({ onItemClick }: { onItemClick?: () => void }) => {
//   const pathname = usePathname();

//   return (
//     <ul className="m-0 flex list-none flex-col gap-[12px] p-0">
//       {navItems.map((item) => {
//         const active =
//           pathname === item.path || pathname.startsWith(item.path + "/");
//         const Icon = item.icon;

//         return (
//           <li key={item.path}>
//             <Link
//               href={item.path}
//               onClick={onItemClick}
//               className={`flex h-[40px] items-center gap-[10px] rounded-[12px] pl-[14px] pr-3 text-[15px] leading-none no-underline transition-colors duration-150 ${
//                 active
//                   ? "bg-[#C8A45D] font-medium text-white"
//                   : "font-normal text-[#8E96A3] hover:bg-white/5 hover:text-white"
//               }`}
//             >
//               <Icon size={18} className="shrink-0" />
//               <span className="flex-1 truncate">{item.name}</span>
//             </Link>
//           </li>
//         );
//       })}
//     </ul>
//   );
// };

// // ─── Sidebar Inner Content ───
// const SidebarContent = ({
//   onLogout,
//   onItemClick,
//   userName,
//   userRole,
// }: SidebarContentProps) => {
//   const initials = userName
//     .split(" ")
//     .map((w) => w[0])
//     .join("")
//     .slice(0, 2)
//     .toUpperCase();

//   return (
//     <div className="flex h-full flex-col bg-[#0C0C0C]">
//       {/* Logo */}
//       <div className="flex justify-center border-b border-white/10 pb-[39px] pt-[50px]">
//         <Link href="/admin/dashboard" onClick={onItemClick} className="block">
//           <Image
//             src={logo}
//             alt="Jazz Select St. Louis"
//             priority
//             className="h-[71px] w-auto object-contain"
//           />
//         </Link>
//       </div>

//       {/* Navigation */}
//       <nav className="flex-1 overflow-y-auto px-[11px] pt-[10px]">
//         <NavList onItemClick={onItemClick} />
//       </nav>

//       {/* Footer */}
//       <div className="border-t border-white/10 px-[11px] pb-[11px] pt-[9px]">
//         <button
//           type="button"
//           onClick={onLogout}
//           className="flex h-[40px] w-full cursor-pointer items-center gap-[10px] border-none bg-transparent pl-[14px] text-[15px] font-normal text-[#6B6B70] transition-colors hover:text-white"
//         >
//           <FiLogOut size={18} className="shrink-0" />
//           <span>Logout</span>
//         </button>

//         {/* Profile card */}
//         <div className="mt-[12px] flex h-[52px] items-center gap-[10px] rounded-[12px] bg-[#161616] px-[12px]">
//           <div className="flex h-[35px] w-[35px] shrink-0 items-center justify-center rounded-[10px] border border-[#C9A45C]/40 bg-[#2A2418] text-[12px] font-semibold text-[#C9A45C]">
//             {initials}
//           </div>
//           <div className="min-w-0">
//             <p className="m-0 truncate text-[15px] font-semibold leading-[19px] text-white">
//               {userName}
//             </p>
//             <p className="m-0 truncate text-[11px] font-medium leading-[15px] text-[#C9A45C]">
//               {userRole}
//             </p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// // ─── Main Sidebar ───
// const Sidebar = ({
//   isSidebarOpen,
//   toggleSidebar,
//   userName = "Admin User",
//   userRole = "Super Admin",
// }: SidebarProps) => {
//   const router = useRouter();
//   const [showModal, setShowModal] = useState(false);

//   const handleLogout = () => {
//     // Close the socket connection before clearing the token
//     // disconnectSocket();

//     localStorage.removeItem("token");
//     localStorage.removeItem("refreshToken");
//     localStorage.removeItem("user");
//     sessionStorage.removeItem("token");
//     sessionStorage.removeItem("refreshToken");
//     sessionStorage.removeItem("user");

//     setShowModal(false);
//     router.push("/admin/login");
//   };

//   return (
//     <>
//       {/* ── Desktop Sidebar (262px = matches the layout's md:ml-[262px]) ── */}
//       <aside
//         className={`${inter.className} fixed bottom-0 left-0 top-0 z-30 hidden w-[262px] overflow-hidden border-r border-white/10 bg-[#0C0C0C] md:flex md:flex-col`}
//       >
//         <SidebarContent
//           onLogout={() => setShowModal(true)}
//           userName={userName}
//           userRole={userRole}
//         />
//       </aside>

//       {/* ── Mobile Backdrop ── */}
//       {isSidebarOpen && (
//         <div
//           className="fixed inset-0 z-[39] bg-black/60 md:hidden"
//           onClick={toggleSidebar}
//         />
//       )}

//       {/* ── Mobile Sidebar ── */}
//       <aside
//         className={`${inter.className} fixed left-0 top-0 z-40 flex h-screen w-[262px] flex-col overflow-hidden border-r border-white/10 bg-[#0C0C0C] transition-transform duration-[280ms] ease-[cubic-bezier(.4,0,.2,1)] md:hidden ${
//           isSidebarOpen ? "translate-x-0" : "-translate-x-full"
//         }`}
//       >
//         <button
//           type="button"
//           onClick={toggleSidebar}
//           aria-label="Close sidebar"
//           className="absolute right-2 top-2 z-10 flex cursor-pointer items-center justify-center rounded-md border-none bg-white/10 p-[6px] text-[#8E96A3] transition-colors hover:bg-white/20 hover:text-white"
//         >
//           <RxCross1 size={12} />
//         </button>
//         <SidebarContent
//           onItemClick={toggleSidebar}
//           onLogout={() => {
//             setShowModal(true);
//             toggleSidebar();
//           }}
//           userName={userName}
//           userRole={userRole}
//         />
//       </aside>

//       {/* ── Logout Confirmation Modal ── */}
//       {showModal && (
//         <div
//           className={`${inter.className} fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4`}
//         >
//           <div className="w-[340px] rounded-[24px] border border-[#C9A45C]/60 bg-[#0C0C0C] px-7 py-7 shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
//             <h3 className="mb-2 text-[18px] font-semibold text-white">
//               Confirm Sign Out
//             </h3>
//             <p className="mb-6 text-[13px] text-[#8E8E93]">
//               Are you sure you want to sign out?
//             </p>
//             <div className="flex justify-end gap-3">
//               <button
//                 type="button"
//                 onClick={() => setShowModal(false)}
//                 className="h-9 cursor-pointer rounded-[10px] border-none bg-[#232227] px-5 text-[13px] font-medium text-[#B5B5BA] transition-colors hover:bg-[#2C2B31]"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="button"
//                 onClick={handleLogout}
//                 className="h-9 cursor-pointer rounded-[10px] border-none bg-[#C8A45D] px-5 text-[13px] font-medium text-white transition hover:brightness-110"
//               >
//                 Yes, Sign Out
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

// export default Sidebar;



// // app/Components/Sidebar/Sidebar.tsx
// "use client";

// import React, { useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import { Poppins } from "next/font/google";
// import type { IconType } from "react-icons";
// import { RxCross1 } from "react-icons/rx";
// import { FiUsers, FiFileText, FiCreditCard, FiSettings, FiLogOut } from "react-icons/fi";
// import { LuLayoutGrid, LuMonitorPlay } from "react-icons/lu";
// import logo from "../../assets/Logo/logo.png";
// // import { disconnectSocket } from "@/lib/socket";

// const poppins = Poppins({
//   subsets: ["latin"],
//   weight: ["400", "500", "600"],
// });

// // ─── Types ───
// interface NavItem {
//   path: string;
//   name: string;
//   icon: IconType;
// }

// interface SidebarProps {
//   isSidebarOpen: boolean;
//   toggleSidebar: () => void;
//   userName?: string;
//   userRole?: string;
// }

// interface SidebarContentProps {
//   onLogout: () => void;
//   onItemClick?: () => void;
//   userName: string;
//   userRole: string;
// }

// // ─── Nav config ───
// const navItems: NavItem[] = [
//   { path: "/admin/dashboard", name: "Dashboard", icon: LuLayoutGrid },
//   { path: "/admin/user-management", name: "User Management", icon: FiUsers },
//   { path: "/admin/system-prompt", name: "System Prompt", icon: FiFileText },
//   { path: "/admin/videos-management", name: "Videos Management", icon: LuMonitorPlay },
//   { path: "/admin/wallet", name: "Wallet", icon: FiCreditCard },
//   { path: "/admin/settings", name: "Settings", icon: FiSettings },
// ];

// // ─── Nav List ───
// const NavList = ({ onItemClick }: { onItemClick?: () => void }) => {
//   const pathname = usePathname();

//   return (
//     <ul className="m-0 flex list-none flex-col gap-[10px] p-0 px-[9px] pt-[9px]">
//       {navItems.map((item) => {
//         const active = pathname === item.path || pathname.startsWith(item.path + "/");
//         const Icon = item.icon;

//         return (
//           <li key={item.path}>
//             <Link
//               href={item.path}
//               onClick={onItemClick}
//               className={`flex h-[30px] items-center gap-2 rounded-[8px] pl-3 pr-3 text-[11px] font-normal no-underline transition-colors duration-150 ${
//                 active
//                   ? "bg-[#d6a06f] text-white"
//                   : "text-[#b8b8b8] hover:bg-white/5 hover:text-white"
//               }`}
//             >
//               <Icon size={14} className="shrink-0" />
//               <span className="flex-1 truncate">{item.name}</span>
//             </Link>
//           </li>
//         );
//       })}
//     </ul>
//   );
// };

// // ─── Sidebar Inner Content ───
// const SidebarContent = ({ onLogout, onItemClick, userName, userRole }: SidebarContentProps) => {
//   const initials = userName
//     .split(" ")
//     .map((w) => w[0])
//     .join("")
//     .slice(0, 2)
//     .toUpperCase();

//   return (
//     <div className="flex h-full flex-col bg-[#0a0a0a]">
//       {/* Logo */}
//       <div className="flex h-[125px] shrink-0 items-start justify-center border-b border-[#1c1c1c] pt-[45px]">
//         <Link href="/admin/dashboard" onClick={onItemClick} className="block">
//           <Image src={logo} alt="MoveitZ X" priority className="h-[50px] w-auto object-contain" />
//         </Link>
//       </div>

//       {/* Navigation */}
//       <nav className="flex-1 overflow-y-auto">
//         <NavList onItemClick={onItemClick} />
//       </nav>

//       {/* Footer */}
//       <div className="shrink-0 border-t border-[#1c1c1c]">
//         <button
//           type="button"
//           onClick={onLogout}
//           className="flex h-[40px] w-full cursor-pointer items-center gap-2 border-none bg-transparent pl-[21px] text-[11px] font-normal text-[#6b6b6b] transition-colors hover:text-white"
//         >
//           <FiLogOut size={14} className="shrink-0" />
//           <span>Logout</span>
//         </button>

//         {/* Profile card */}
//         <div className="mx-[9px] mb-[10px] mt-[3px] flex h-[42px] items-center gap-[7px] rounded-[10px] bg-[#161616] pl-[10px]">
//           <div className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-[8px] border border-[#d6a06f]/60 bg-[#2a2218] text-[9px] font-semibold text-[#d6a06f]">
//             {initials}
//           </div>
//           <div className="min-w-0 leading-none">
//             <p className="truncate text-[11px] font-medium leading-[14px] text-white">{userName}</p>
//             <p className="mt-[1px] truncate text-[8.5px] font-normal leading-[11px] text-[#d6a06f]">{userRole}</p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// // ─── Main Sidebar ───
// const Sidebar = ({
//   isSidebarOpen,
//   toggleSidebar,
//   userName = "Admin User",
//   userRole = "Super Admin",
// }: SidebarProps) => {
//   const router = useRouter();
//   const [showModal, setShowModal] = useState(false);

//   const handleLogout = () => {
//     // disconnectSocket();

//     localStorage.removeItem("token");
//     localStorage.removeItem("refreshToken");
//     localStorage.removeItem("user");
//     sessionStorage.removeItem("token");
//     sessionStorage.removeItem("refreshToken");
//     sessionStorage.removeItem("user");

//     setShowModal(false);
//     router.push("/");
//   };

//   return (
//     <div className={poppins.className}>
//       {/* ── Desktop Sidebar ── */}
//       <aside className="fixed bottom-0 left-0 top-0 z-30 hidden w-[184px] overflow-hidden border-r border-[#1c1c1c] bg-[#0a0a0a] md:flex md:flex-col">
//         <SidebarContent
//           onLogout={() => setShowModal(true)}
//           userName={userName}
//           userRole={userRole}
//         />
//       </aside>

//       {/* ── Mobile Backdrop ── */}
//       {isSidebarOpen && (
//         <div className="fixed inset-0 z-[39] bg-black/60 md:hidden" onClick={toggleSidebar} />
//       )}

//       {/* ── Mobile Sidebar ── */}
//       <aside
//         className={`fixed left-0 top-0 z-40 flex h-screen w-[184px] flex-col overflow-hidden border-r border-[#1c1c1c] bg-[#0a0a0a] transition-transform duration-[280ms] ease-[cubic-bezier(.4,0,.2,1)] md:hidden ${
//           isSidebarOpen ? "translate-x-0" : "-translate-x-full"
//         }`}
//       >
//         <button
//           type="button"
//           onClick={toggleSidebar}
//           aria-label="Close sidebar"
//           className="absolute right-2 top-2 z-10 flex cursor-pointer items-center justify-center rounded-md border-none bg-white/5 p-[6px] text-[#b8b8b8] transition-colors hover:bg-white/10"
//         >
//           <RxCross1 size={12} />
//         </button>
//         <SidebarContent
//           onItemClick={toggleSidebar}
//           onLogout={() => {
//             setShowModal(true);
//             toggleSidebar();
//           }}
//           userName={userName}
//           userRole={userRole}
//         />
//       </aside>

//       {/* ── Logout Confirmation Modal (dark theme to match) ── */}
//       {showModal && (
//         <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4">
//           <div className="w-[340px] rounded-[24px] border border-[#d6a06f]/40 bg-[#09090a] px-7 py-7 shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
//             <h3 className="mb-2 text-[16px] font-medium text-white">Confirm Sign Out</h3>
//             <p className="mb-6 text-[13px] text-[#8a8a8a]">Are you sure you want to sign out?</p>
//             <div className="flex justify-end gap-3">
//               <button
//                 type="button"
//                 onClick={() => setShowModal(false)}
//                 className="h-[38px] cursor-pointer rounded-[8px] border border-[#2a2a2e] bg-[#1f1f23] px-5 text-[13px] font-medium text-[#b8b8b8] transition-colors hover:text-white"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="button"
//                 onClick={handleLogout}
//                 className="h-[38px] cursor-pointer rounded-[8px] border-none bg-gradient-to-br from-[#f2cba3] via-[#cf9d73] to-[#a2704a] px-5 text-[13px] font-medium text-white transition hover:brightness-110"
//               >
//                 Yes, Sign Out
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Sidebar;