"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldAlert, BadgeCheck, CreditCard, Settings, LayoutDashboard } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

export function AdminSidebar() {
  const pathname = usePathname();

  const adminLinks = [
    { name: "Command Center", href: "/admin", icon: ShieldAlert },
    { name: "Invoice Queue", href: "/admin/invoices", icon: BadgeCheck },
    { name: "Payment Proofs", href: "/admin/payments", icon: CreditCard },
    { name: "Team Management", href: "/admin/team", icon: ShieldAlert },
  ];

  return (
    <aside className="w-64 border-r border-rose-500/20 bg-slate-950/95 backdrop-blur h-screen sticky top-0 flex flex-col z-40 hidden md:flex">
      <div className="h-16 flex items-center px-6 border-b border-rose-500/20 shrink-0 bg-slate-900/50">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-rose-600 to-amber-500 flex items-center justify-center shadow-[0_0_10px_rgba(244,63,94,0.5)]">
            <ShieldAlert className="text-white w-4 h-4" />
          </div>
          <span className="font-bold text-lg tracking-tight text-white">FlowAdmin</span>
        </Link>
      </div>
      
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        <div className="mb-4 px-2 text-[10px] font-black text-rose-500 uppercase tracking-[0.2em]">
          System Control
        </div>
        {adminLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                isActive 
                ? "bg-gradient-to-r from-rose-500/20 to-transparent text-rose-400 font-bold border-l-2 border-rose-500" 
                : "text-slate-400 hover:bg-slate-900 hover:text-slate-200 border-l-2 border-transparent"
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? "text-rose-500" : "text-slate-500"}`} />
              {link.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-rose-500/20 bg-slate-900/50 space-y-2 shrink-0">
        <Link href="/dashboard/settings" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors">
          <Settings className="h-4 w-4" />
          Settings
        </Link>
        <div className="flex items-center justify-between px-3 pt-2">
          <span className="text-sm text-slate-400">Theme</span>
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
}
