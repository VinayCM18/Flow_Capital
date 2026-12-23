import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <header className="border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5 text-foreground">
            <img
              src="/logo.png"
              alt="FlowCapital"
              className="h-7 w-7 rounded-md object-cover border border-border"
            />
            <span className="text-[15px] font-semibold tracking-tight">FlowCapital</span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[440px]">
          {children}
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-muted-foreground border-t border-border/60 bg-background">
        <span>FlowCapital · Encrypted authentication · </span>
        <Link href="/terms" className="hover:text-foreground underline-offset-4 hover:underline">Terms</Link>
        <span> · </span>
        <Link href="/privacy" className="hover:text-foreground underline-offset-4 hover:underline">Privacy</Link>
      </footer>
    </div>
  );
}
