// app/(main)/(dashboard)/(admin)/admin/layout.tsx
"use client";

import React, { useState } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import Sidebar from "../../../../Components/Sidebar/Sidebar";
import DashboardHeader from "../../../../Components/Sidebar/DashboardHeader";
import { useAuthGuard } from "../../../../hooks/useAuthGuard";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const isAuthed = useAuthGuard();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  if (!isAuthed) return <main className="h-screen w-full bg-[#101010]" />;

  return (
    <main
      className={`flex h-screen w-full bg-[#f4f4f4] ${geistSans.variable} ${geistMono.variable}`}
    >
      <Sidebar isSidebarOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />

      <section className="flex h-full min-w-0 flex-1 flex-col md:ml-[262px]">
        <DashboardHeader toggleSidebar={toggleSidebar} />

        {/* Page content: padding page-er nijer-i ache, tai ekhane kono padding nai */}
        <div className="flex-1 overflow-auto">{children}</div>
      </section>
    </main>
  );
}