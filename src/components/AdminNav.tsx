"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  CalendarClock,
  Cookie,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  PackageCheck,
  Settings,
} from "lucide-react";

const ADMIN_TABS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: PackageCheck },
  { href: "/admin/products", label: "Products", icon: Cookie },
  { href: "/admin/schedule", label: "Schedule", icon: CalendarClock },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminNav({ email }: { email: string }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="border-b border-cocoa/15 bg-cream-light">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span className="rounded-full bg-rose/45 px-3 py-1 font-rounded text-xs font-semibold text-cocoa">
            Admin
          </span>
          <nav className="flex items-center gap-1.5" aria-label="Admin navigation">
            {ADMIN_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = pathname === tab.href;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition sm:text-sm ${
                    active
                      ? "bg-cocoa text-cream"
                      : "text-cocoa/80 hover:bg-rose/25 hover:text-cocoa"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="hidden text-cocoa/70 md:inline">{email}</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-full border border-cocoa/20 bg-cream px-3 py-1.5 font-semibold text-cocoa hover:bg-rose/20"
          >
            <span>Storefront</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 rounded-full bg-cocoa/10 px-3 py-1.5 font-semibold text-cocoa hover:bg-cocoa/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Log Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
