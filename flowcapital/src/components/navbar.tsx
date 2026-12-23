"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 text-foreground">
          <img
            src="/logo.png"
            alt="FlowCapital"
            className="h-7 w-7 rounded-md object-cover border border-border"
          />
          <span className="text-[15px] font-semibold tracking-tight">
            FlowCapital
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          <Link href="/#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Capabilities
          </Link>
          <Link href="/#calculator" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Calculator
          </Link>
          <Link href="/#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            How it works
          </Link>
          <Link
            href="/?guide=true"
            onClick={(e) => {
              if (typeof window !== "undefined" && window.location.pathname === "/") {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent("open-user-guide"));
              }
            }}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Guide
          </Link>
          <Link href="/transparency" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Transparency
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link href="/auth/login" className="hidden sm:inline-flex">
            <Button variant="ghost" size="sm" className="h-9 px-3.5 text-sm font-medium">
              Sign in
            </Button>
          </Link>
          <Link href="/auth/register">
            <Button size="sm" className="h-9 px-4 text-sm font-medium">
              Create account
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
