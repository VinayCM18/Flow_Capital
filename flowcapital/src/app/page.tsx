"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Users,
  FileSearch,
  Landmark,
  ShieldCheck,
  Clock,
  CheckCircle2,
  MessageSquare,
  HelpCircle,
} from "lucide-react";
import { UserGuideModal } from "@/components/user-guide-modal";
import { Chatbot } from "@/components/chatbot";

const CAPABILITIES = [
  {
    icon: FileSearch,
    title: "Automated Underwriting",
    desc: "Invoice records, GST details, and buyer payment history are evaluated consistently to produce transparent credit grades.",
  },
  {
    icon: Landmark,
    title: "Structured Receivables",
    desc: "Approved trade invoices are divided into traceable fractional units so multiple liquidity providers can participate.",
  },
  {
    icon: Clock,
    title: "Accelerated Payouts",
    desc: "Reduce receivable cycles from 60–90 days to same-day disbursements once buyer verification clears.",
  },
  {
    icon: ShieldCheck,
    title: "Escrow Settlement",
    desc: "Repayments route through structured clearing accounts with full transaction ledger visibility for every party.",
  },
];

const WORKFLOW_STEPS = [
  { step: "01", title: "Submit invoice", desc: "Upload a verified trade invoice or sync via your ERP workflow." },
  { step: "02", title: "Credit review", desc: "Risk scoring assigns a grade, advance ratio, and discount rate." },
  { step: "03", title: "Buyer confirmation", desc: "Enterprise buyer verifies invoice authenticity and maturity date." },
  { step: "04", title: "Pool funding", desc: "Capital is committed by investors and disbursed to the supplier." },
  { step: "05", title: "Maturity settlement", desc: "On due date, payment settles principal and yield automatically." },
];

const ROLE_CARDS = [
  {
    href: "/auth/register?role=SME",
    icon: Briefcase,
    title: "For Businesses (SME)",
    subtitle: "Invoice discounting",
    desc: "Convert approved receivables into immediate working capital without pledging collateral.",
    cta: "Open SME account",
  },
  {
    href: "/auth/register?role=ENTERPRISE",
    icon: Building2,
    title: "For Enterprises",
    subtitle: "Supply chain finance",
    desc: "Verify supplier invoices, extend payable comfort, and keep critical vendors funded.",
    cta: "Open Enterprise account",
  },
  {
    href: "/auth/register?role=INVESTOR",
    icon: Users,
    title: "For Investors",
    subtitle: "Fixed-income receivables",
    desc: "Allocate capital across short-duration, grade-scored trade receivables with clear maturity dates.",
    cta: "Open Investor account",
  },
];

const formatINR = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(value));

export default function Home() {
  const [amount, setAmount] = useState(1500000);
  const [days, setDays] = useState(45);
  const [openGuide, setOpenGuide] = useState(false);
  const [openChatbot, setOpenChatbot] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("guide") === "true") {
        setOpenGuide(true);
        window.history.replaceState({ path: window.location.pathname }, "", window.location.pathname);
      }
    }
  }, []);

  useEffect(() => {
    const handleOpenGuide = () => setOpenGuide(true);
    window.addEventListener("open-user-guide", handleOpenGuide);
    return () => window.removeEventListener("open-user-guide", handleOpenGuide);
  }, []);

  // Discount & advance calculation
  const platformFeeRate = amount > 2500000 ? 0.012 : 0.018;
  const platformFee = amount * platformFeeRate;
  const daysAdjustment = days / 365;
  const discountRate = days < 30 ? 0.08 : days < 60 ? 0.105 : 0.125;
  const discountCharged = amount * discountRate * daysAdjustment;
  const cashAdvanced = amount * 0.9;
  const netPayout = cashAdvanced - platformFee - discountCharged;

  const riskGrade =
    amount > 4500000 || days > 80
      ? { label: "Grade C", detail: "Higher tenor / exposure", tone: "text-red-700 dark:text-red-400 bg-red-500/10 border-red-500/20" }
      : amount > 3500000 && days > 75
      ? { label: "Grade B", detail: "Moderate exposure", tone: "text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/20" }
      : { label: "Grade A", detail: "Prime receivable", tone: "text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20" };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-border bg-background">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-16 pb-20 md:pt-24 md:pb-24">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground mb-6">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                B2B Invoice Financing Platform
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-tight text-foreground leading-[1.08]">
                Turn unpaid invoices into predictable working capital.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
                FlowCapital connects suppliers, enterprise buyers, and capital providers on one transparent ledger—so businesses get paid earlier and investors earn structured short-duration returns.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/auth/register">
                  <Button size="lg" className="h-11 px-6 text-sm font-medium">
                    Create account
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/auth/login">
                  <Button variant="outline" size="lg" className="h-11 px-6 text-sm font-medium">
                    Sign in
                  </Button>
                </Link>
                <button
                  type="button"
                  onClick={() => setOpenGuide(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  <HelpCircle className="h-4 w-4" />
                  Platform guide
                </button>
              </div>
            </div>

            {/* Role cards */}
            <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-4">
              {ROLE_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.title}
                    href={card.href}
                    className="group flex flex-col justify-between rounded-xl border border-border bg-card p-6 transition-colors hover:border-foreground/30 hover:bg-muted/30"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted/60 text-foreground">
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                          {card.subtitle}
                        </span>
                      </div>
                      <h2 className="text-base font-semibold text-foreground">{card.title}</h2>
                      <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{card.desc}</p>
                    </div>
                    <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                      {card.cta}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Key metrics band */}
        <section className="border-b border-border bg-muted/30">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:divide-x sm:divide-border">
              <div className="sm:pr-8">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Advance Ratio</p>
                <p className="mt-1.5 text-3xl font-semibold tracking-tight tabular-nums text-foreground">Up to 90%</p>
                <p className="mt-1 text-xs text-muted-foreground">Of verified invoice face value</p>
              </div>
              <div className="sm:px-8">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Typical Tenor</p>
                <p className="mt-1.5 text-3xl font-semibold tracking-tight tabular-nums text-foreground">15–90 days</p>
                <p className="mt-1 text-xs text-muted-foreground">Aligned to commercial payment terms</p>
              </div>
              <div className="sm:pl-8">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Target Yield Range</p>
                <p className="mt-1.5 text-3xl font-semibold tracking-tight tabular-nums text-foreground">8.0–12.5%</p>
                <p className="mt-1 text-xs text-muted-foreground">Illustrative annualized rate by grade</p>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Calculator */}
        <section id="calculator" className="border-b border-border bg-background">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Estimate</p>
                <h2 className="text-3xl font-semibold tracking-tight text-foreground">
                  Invoice advance calculator
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Preview net disbursement, platform fees, and discount charges based on invoice value and settlement tenor. Final terms depend on underwriting and buyer rating.
                </p>
                <div className="pt-2 space-y-2.5 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-500 shrink-0" />
                    <span>No hidden prepayment penalties</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-500 shrink-0" />
                    <span>Lower fee tier on invoices above ₹25,00,000</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-xl border border-border bg-card p-6 sm:p-8 shadow-sm">
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label htmlFor="invoice-amount" className="text-sm font-medium text-foreground">
                        Invoice face value
                      </label>
                      <span className="text-sm font-semibold tabular-nums text-foreground">
                        {formatINR(amount)}
                      </span>
                    </div>
                    <input
                      id="invoice-amount"
                      type="range"
                      min={100000}
                      max={5000000}
                      step={50000}
                      value={amount}
                      onChange={(e) => setAmount(Number(e.target.value))}
                      className="w-full accent-slate-900 dark:accent-slate-100 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] text-muted-foreground mt-1 tabular-nums">
                      <span>₹1L</span>
                      <span>₹50L</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label htmlFor="invoice-days" className="text-sm font-medium text-foreground">
                        Repayment tenor
                      </label>
                      <span className="text-sm font-semibold tabular-nums text-foreground">{days} days</span>
                    </div>
                    <input
                      id="invoice-days"
                      type="range"
                      min={15}
                      max={90}
                      step={5}
                      value={days}
                      onChange={(e) => setDays(Number(e.target.value))}
                      className="w-full accent-slate-900 dark:accent-slate-100 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] text-muted-foreground mt-1 tabular-nums">
                      <span>15 days</span>
                      <span>90 days</span>
                    </div>
                  </div>

                  <div className="border-t border-border pt-5 space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Gross advance (90%)</span>
                      <span className="font-medium tabular-nums text-foreground">{formatINR(cashAdvanced)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">
                        Discount charge ({(discountRate * 100).toFixed(1)}% p.a. prorated)
                      </span>
                      <span className="font-medium tabular-nums text-foreground">− {formatINR(discountCharged)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">
                        Platform fee ({(platformFeeRate * 100).toFixed(1)}%)
                      </span>
                      <span className="font-medium tabular-nums text-foreground">− {formatINR(platformFee)}</span>
                    </div>
                    <div className="border-t border-border pt-3 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-foreground">Estimated net payout</p>
                        <p className="text-xs text-muted-foreground">Remaining 10% released on settlement</p>
                      </div>
                      <span className="text-2xl font-semibold tabular-nums text-foreground">{formatINR(netPayout)}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${riskGrade.tone}`}>
                        {riskGrade.label}
                      </span>
                      <span className="text-xs text-muted-foreground">{riskGrade.detail}</span>
                    </div>
                    <Link href="/auth/register?role=SME" className="text-xs font-medium text-foreground hover:underline underline-offset-4">
                      Submit an invoice →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities */}
        <section id="features" className="border-b border-border bg-muted/20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Capabilities</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
                Built for operational clarity
              </h2>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Every workflow—from document upload to maturity payout—is designed for finance teams that need auditable records.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border border border-border rounded-xl overflow-hidden">
              {CAPABILITIES.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="bg-card p-6 space-y-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted/60 text-foreground">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="border-b border-border bg-background">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Process</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
                How financing flows
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {WORKFLOW_STEPS.map((item) => (
                <div key={item.step} className="border-t-2 border-border pt-4 space-y-2">
                  <span className="text-xs font-mono font-medium text-muted-foreground">{item.step}</span>
                  <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Investor section */}
        <section id="investors" className="bg-muted/20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Capital Providers</p>
                <h2 className="text-3xl font-semibold tracking-tight text-foreground">
                  Short-duration returns backed by real receivables
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Review individual invoice listings with explicit risk grades, buyer profiles, and due dates—then deploy capital on terms that match your liquidity window.
                </p>
                <ul className="space-y-2.5 text-sm text-foreground">
                  {[
                    "Asset-backed by verified corporate trade invoices",
                    "Transparent grading before committing capital",
                    "Real-time ledger tracking from funding to repayment",
                    "Flexible diversification across sectors and tenors",
                  ].map((line) => (
                    <li key={line} className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-500 shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2 flex items-center gap-3">
                  <Link href="/auth/register?role=INVESTOR">
                    <Button size="lg" className="h-10 px-5 text-sm font-medium">
                      Start as investor
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/transparency">
                    <Button variant="outline" size="lg" className="h-10 px-5 text-sm font-medium">
                      View ledger
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
                  <div className="border-b border-border px-6 py-4 flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground">Illustrative Portfolio Terms</span>
                    <span className="text-xs text-muted-foreground">By risk grade</span>
                  </div>
                  <div className="divide-y divide-border text-sm">
                    {[
                      { grade: "Grade A", tenor: "15–30 days", rate: "8.0% – 9.5%", risk: "Low" },
                      { grade: "Grade B", tenor: "31–60 days", rate: "9.5% – 11.0%", risk: "Moderate" },
                      { grade: "Grade C", tenor: "61–90 days", rate: "11.0% – 12.5%", risk: "Elevated" },
                    ].map((row) => (
                      <div key={row.grade} className="grid grid-cols-4 px-6 py-4 items-center">
                        <span className="font-medium text-foreground">{row.grade}</span>
                        <span className="text-muted-foreground tabular-nums">{row.tenor}</span>
                        <span className="font-medium text-foreground tabular-nums">{row.rate}</span>
                        <span className="text-right text-xs text-muted-foreground">{row.risk}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-border bg-muted/40 px-6 py-3 text-[11px] text-muted-foreground">
                    Illustrative rates for demonstration. Actual pricing depends on underwriting.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Clean, understated support trigger */}
      <button
        type="button"
        onClick={() => setOpenChatbot((prev) => !prev)}
        aria-label="Open support assistant"
        className="fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-md transition-colors hover:bg-muted cursor-pointer"
      >
        <MessageSquare className="h-4.5 w-4.5" />
      </button>

      <UserGuideModal isOpen={openGuide} onClose={() => setOpenGuide(false)} />
      <Chatbot isOpen={openChatbot} onClose={() => setOpenChatbot(false)} />
    </div>
  );
}
