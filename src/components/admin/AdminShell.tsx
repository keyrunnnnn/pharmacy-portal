"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Building2,
  ClipboardList,
  Cross,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Pill,
  QrCode,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  user: { email: string; fullName: string; role: string };
  children: React.ReactNode;
}

const navItems = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/medicines", label: "Medicines", icon: Pill },
  { href: "/admin/inventory", label: "Stock & Imports", icon: ClipboardList },
  { href: "/admin/enquiries", label: "Enquiries & Rx", icon: Inbox },
  { href: "/admin/articles", label: "Health Articles", icon: BookOpen },
  { href: "/admin/pharmacy", label: "Pharmacy & Licence", icon: Building2 },
  { href: "/qr-access", label: "Counter QR Poster", icon: QrCode },
];

export function AdminShell({ user, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex bg-[#F4F7F5] text-[#1F2937]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-[#053D2D] text-[#D8EAE2] shrink-0">
        <div className="flex h-16 items-center gap-2.5 px-5 border-b border-white/10">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DDF4EC] text-[#053D2D]">
            <Cross className="w-4 h-4" strokeWidth={2.5} />
          </div>
          <div className="leading-tight">
            <span className="block text-sm font-bold text-white">
              Pharmacy Admin
            </span>
            <span className="block text-[10.5px] text-[#9CC7B4]">
              Inventory &amp; Compliance
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#DDF4EC] text-[#053D2D] font-semibold"
                    : "text-[#CBE3D8] hover:bg-white/10 hover:text-white"
                )}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          <Link
            href="/"
            className="flex items-center justify-between rounded-xl bg-white/8 px-3.5 py-2 text-xs text-[#D8EAE2] hover:bg-white/15"
          >
            <span>View Live Storefront</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <div className="px-2 pt-1 text-[11px] text-[#9CC7B4] truncate">
            <p className="font-semibold text-white truncate">{user.fullName}</p>
            <p className="truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-[#FBD5D5] hover:bg-[#991B1B]/30 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-[#053D2D] text-[#D8EAE2] flex flex-col">
            <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
              <span className="text-sm font-bold text-white">Pharmacy Admin</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="text-white/80"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {navItems.map((item) => {
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium",
                      active
                        ? "bg-[#DDF4EC] text-[#053D2D] font-semibold"
                        : "text-[#CBE3D8] hover:bg-white/10"
                    )}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-3 border-t border-white/10">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-[#FBD5D5]"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#DCE7E0] bg-white px-4">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg border border-[#DCE7E0] p-1.5"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-sm font-bold text-[#075B43]">Pharmacy Admin</span>
          <Link href="/" className="text-xs font-medium text-[#13865B]">
            Site
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
