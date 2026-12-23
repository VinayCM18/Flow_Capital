import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 text-foreground">
              <img
                src="/logo.png"
                alt="FlowCapital"
                className="h-7 w-7 rounded-md object-cover border border-border"
              />
              <span className="text-[15px] font-semibold tracking-tight">
                FlowCapital
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
              Structured invoice financing and supply chain liquidity for SMEs, enterprise buyers, and capital providers.
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-3">Platform</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li><Link href="/auth/register?role=SME" className="hover:text-foreground transition-colors">SME Financing</Link></li>
              <li><Link href="/auth/register?role=ENTERPRISE" className="hover:text-foreground transition-colors">Enterprise Buyers</Link></li>
              <li><Link href="/auth/register?role=INVESTOR" className="hover:text-foreground transition-colors">Investor Marketplace</Link></li>
              <li><Link href="/transparency" className="hover:text-foreground transition-colors">Transparency Ledger</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-3">Company</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-foreground transition-colors">About</Link></li>
              <li><Link href="/contact" className="hover:text-foreground transition-colors">Contact</Link></li>
              <li><Link href="/terms" className="hover:text-foreground transition-colors">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} FlowCapital. All rights reserved.</p>
          <p>Trade receivables financing platform</p>
        </div>
      </div>
    </footer>
  );
}
