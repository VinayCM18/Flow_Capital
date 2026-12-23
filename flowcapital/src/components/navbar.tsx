"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import { motion } from "framer-motion";

export function Navbar() {
  return (
    <motion.header 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-5 left-1/2 -translate-x-1/2 w-[92%] max-w-5xl z-50 rounded-full border border-white/15 bg-[#030712]/50 backdrop-blur-xl px-6 py-2 shadow-2xl"
    >
      <div className="flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <img 
            src="/logo.png" 
            alt="FlowCapital Logo" 
            className="w-8 h-8 rounded-lg object-cover shadow-lg shadow-blue-500/20 border border-white/10"
          />
          <span className="font-extrabold text-lg tracking-tight text-white hidden sm:block">
            FlowCapital
          </span>
        </Link>
        
        <nav className="hidden md:flex items-center gap-8">
          <Link href="#features" className="text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-white transition-colors">Features</Link>
          <Link href="#how-it-works" className="text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-white transition-colors">How it Works</Link>
          <Link 
            href="/?guide=true" 
            onClick={(e) => {
              if (typeof window !== "undefined" && window.location.pathname === "/") {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent("open-user-guide"));
              }
            }} 
            className="text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-white transition-colors"
          >
            User Guide
          </Link>
          <Link href="/transparency" className="text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-white transition-colors">Transparency</Link>
        </nav>

        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Link href="/login" className="hidden sm:block text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-white transition-colors mr-2">
            Log in
          </Link>
          <Link href="/register">
            <Button className="bg-[#0284c7] hover:bg-[#0369a1] text-white text-xs font-bold uppercase tracking-wider rounded-full px-5 h-9 shadow-lg shadow-sky-500/20">
              Join Protocol
            </Button>
          </Link>
        </div>
      </div>
    </motion.header>
  );
}
