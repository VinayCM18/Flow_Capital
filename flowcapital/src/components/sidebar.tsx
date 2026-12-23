"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, UploadCloud, PieChart, Settings, FileText, Activity, Building2, Network, ShieldAlert, BadgeCheck, CreditCard } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

export function Sidebar() {
  const pathname = usePathname();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const userData = localStorage.getItem("flowcapital_user");
    if (userData) {
      try {
         setRole(JSON.parse(userData).role);
      } catch {}
    }
  }, []);

  const isInvestor = pathname?.includes("investor") || role === "INVESTOR";
  const isEnterprise = pathname?.includes("enterprise") || role === "ENTERPRISE";
  
  const smeLinks = [
    { name: "Dashboard", href: "/dashboard/sme", icon: LayoutDashboard },
    { name: "Upload Invoice", href: "/dashboard/sme/upload", icon: UploadCloud },
    { name: "Transactions", href: "/dashboard/sme/transactions", icon: FileText },
    { name: "Analytics", href: "/dashboard/sme/analytics", icon: PieChart },
  ];

  const investorLinks = [
    { name: "Portfolio", href: "/dashboard/investor", icon: LayoutDashboard },
    { name: "Live Marketplace", href: "/dashboard/investor/marketplace", icon: Activity },
    { name: "Analytics", href: "/dashboard/investor/analytics", icon: PieChart },
  ];

  const enterpriseLinks = [
    { name: "Global Overview", href: "/dashboard/enterprise", icon: Building2 },
    { name: "Analytics", href: "/dashboard/enterprise/analytics", icon: PieChart },
  ];

  const links = isEnterprise ? enterpriseLinks : isInvestor ? investorLinks : smeLinks;

  return (
    <aside className="w-64 border-r border-border bg-sidebar h-screen sticky top-0 flex flex-col z-40 hidden md:flex">
      <div className="h-16 flex items-center px-5 border-b border-border shrink-0">
        <Link href="/" className="flex items-center gap-2.5 text-foreground">
          <img
            src="/logo.png"
            alt="FlowCapital"
            className="w-7 h-7 rounded-md object-cover border border-border"
          />
          <span className="font-semibold text-[15px] tracking-tight">FlowCapital</span>
        </Link>
      </div>
      
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        <div className="mb-3 px-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
        {isEnterprise ? "Enterprise" : isInvestor ? "Investor" : "Business"}
        </div>
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors ${
                isActive 
                ? "bg-accent text-foreground font-medium border border-border/60" 
                : "text-muted-foreground hover:bg-accent/60 hover:text-foreground border border-transparent"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {link.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border space-y-1 shrink-0">
        <Link href="/dashboard/settings" className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-muted-foreground hover:bg-accent/60 hover:text-foreground transition-colors">
          <Settings className="h-4 w-4 shrink-0" />
          Settings
        </Link>
        <div className="flex items-center justify-between px-3 py-1.5">
          <span className="text-xs font-medium text-muted-foreground">Appearance</span>
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
}
