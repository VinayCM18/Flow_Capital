"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Loader2, ShieldCheck, CheckCircle2, Lock, FileText, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function RoleGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ id: string; role: string } | null>(null);
  const [acceptedCheckbox, setAcceptedCheckbox] = useState(false);
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem("flowcapital_user");
    const token = localStorage.getItem("flowcapital_token");

    if (!userData || !token) {
      console.warn("RoleGuard: No user data or token found. Redirecting to landing page.");
      router.replace("/");
      return;
    }

    const user = JSON.parse(userData);
    const role = user.role;
    setCurrentUser(user);

    // Skip terms check for admin
    if (role !== "ADMIN") {
      const termsAccepted = localStorage.getItem(`flowcapital_terms_accepted_${user.id}`);
      if (termsAccepted !== "true") {
        setShowTerms(true);
      }
    }

    if (pathname.includes("/admin") && role !== "ADMIN") {
      console.warn(`RoleGuard: User role ${role} attempted to access /admin. Redirecting to their dashboard.`);
      router.replace(
        role === "ENTERPRISE" ? "/dashboard/enterprise" : 
        role === "INVESTOR" ? "/dashboard/investor" : "/dashboard/sme"
      );
      return;
    }

    if (pathname.includes("/dashboard/investor") && role !== "INVESTOR") {
      router.replace(role === "ADMIN" ? "/admin" : role === "ENTERPRISE" ? "/dashboard/enterprise" : "/dashboard/sme");
      return;
    }

    if (pathname.includes("/dashboard/sme") && role !== "SME") {
      router.replace(role === "ADMIN" ? "/admin" : role === "ENTERPRISE" ? "/dashboard/enterprise" : "/dashboard/investor");
      return;
    }

    if (pathname.includes("/dashboard/enterprise") && role !== "ENTERPRISE") {
      router.replace(role === "ADMIN" ? "/admin" : role === "INVESTOR" ? "/dashboard/investor" : "/dashboard/sme");
      return;
    }

    setAuthorized(true);
  }, [pathname, router]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    // Check if user scrolled 90% or more of the terms text
    if (target.scrollHeight - target.scrollTop <= target.clientHeight + 40) {
      setHasScrolledToBottom(true);
    }
  };

  const handleAcceptTerms = () => {
    if (!currentUser) return;
    localStorage.setItem(`flowcapital_terms_accepted_${currentUser.id}`, "true");
    setShowTerms(false);
  };

  if (!authorized) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
      </div>
    );
  }

  // Terms and Conditions Interceptor
  if (showTerms && currentUser) {
    const isSme = currentUser.role === "SME";
    const isInvestor = currentUser.role === "INVESTOR";
    const isEnterprise = currentUser.role === "ENTERPRISE";

    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/95 backdrop-blur-md px-4 overflow-y-auto py-10 font-sans text-slate-200">
        <div className="w-full max-w-3xl bg-[#0f172a]/90 border border-slate-700/80 rounded-[28px] p-6 md:p-10 shadow-2xl flex flex-col relative overflow-hidden">
          {/* Decorative Web3 light effects */}
          <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-[radial-gradient(circle,rgba(56,189,248,0.12),transparent_60%)] blur-[50px] pointer-events-none"></div>
          <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-[radial-gradient(circle,rgba(168,85,247,0.12),transparent_60%)] blur-[50px] pointer-events-none"></div>

          {/* Header */}
          <div className="flex items-center gap-4 border-b border-slate-800 pb-6 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.2)]">
              <Lock className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-[11px] text-sky-400 uppercase tracking-widest font-bold font-mono">Onboarding Security Portal</span>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white mt-0.5">
                {isSme && "SME Liquidity & Factoring Terms"}
                {isInvestor && "Investor Yield & Asset Security Rules"}
                {isEnterprise && "Corporate Supply Chain Financing Terms"}
                {!isSme && !isInvestor && !isEnterprise && "FlowCapital Terms of Service"}
              </h2>
            </div>
          </div>

          <p className="text-sm text-slate-400 mb-6 leading-relaxed">
            Welcome to the FlowCapital Decentralized Liquidity Protocol. As a new user, you must carefully read, review, and accept the following role-specific terms and conditions to authorize your system access credentials and proceed to the dashboard.
          </p>

          {/* Terms content container */}
          <div 
            onScroll={handleScroll}
            className="w-full h-[280px] bg-slate-950/80 border border-slate-800 rounded-xl p-5 overflow-y-auto mb-6 text-sm text-slate-300 leading-relaxed font-mono custom-scrollbar divide-y divide-slate-800"
          >
            {isSme && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-white font-bold text-base flex items-center gap-2 mb-2"><FileText className="w-4 h-4 text-sky-400" /> 1. Receivables Factoring & Dynamic Discounting</h4>
                  <p>The SME (Merchant/Supplier) agrees to upload authentic and verified corporate receivables. You authorize FlowCapital's Machine Learning Credit Oracle to query GST, e-Way bills, and financial ledger data to dynamically calculate risk assessments, interest parameters, and advance percentages.</p>
                </div>
                <div className="pt-4">
                  <h4 className="text-white font-bold text-base flex items-center gap-2 mb-2"><FileText className="w-4 h-4 text-sky-400" /> 2. Invoice Tokenization Engine</h4>
                  <p>By uploading invoices, you agree that approved trade receivables will be tokenized as composite digital NFT assets on the Base Layer-2 network. The tokenized invoice is split into fractional shares enabling open investor funding pools.</p>
                </div>
                <div className="pt-4">
                  <h4 className="text-white font-bold text-base flex items-center gap-2 mb-2"><FileText className="w-4 h-4 text-sky-400" /> 3. Escrow and Autonomous Settlement</h4>
                  <p>The SME irrevocably authorizes FlowCapital to collect settlement payments directly from the obligated Corporate Buyer. On the due date, funds are automatically routed via Smart Contract to repay the initial investors. In case of buyer default, the protocol's recovery mechanisms and security deposits will be triggered.</p>
                </div>
              </div>
            )}

            {isInvestor && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-white font-bold text-base flex items-center gap-2 mb-2"><FileText className="w-4 h-4 text-teal-400" /> 1. Yield Parameters & Predicting APY</h4>
                  <p>Targeted yield percentages (8-15% targeted APY) are calculated using deep-risk models. The Investor acknowledges that yield returns depend on timely payment by the obligated Corporate Buyer. Capital yields are paid autonomously upon smart contract settlement.</p>
                </div>
                <div className="pt-4">
                  <h4 className="text-white font-bold text-base flex items-center gap-2 mb-2"><FileText className="w-4 h-4 text-teal-400" /> 2. Asset Collateralization & Compositions</h4>
                  <p>Every investment corresponds to a fractional purchase of real-world trade receivables. Invoices are secured by underlying commercial transaction records and buyer obligations. If a buyer fails to settle, recovery proceeds will be shared pro-rata among fractional NFT holders.</p>
                </div>
                <div className="pt-4">
                  <h4 className="text-white font-bold text-base flex items-center gap-2 mb-2"><FileText className="w-4 h-4 text-teal-400" /> 3. Smart Contract and Network Exposure</h4>
                  <p>The Investor agrees to interface directly with decentralized liquidity protocols. Transactions completed on-chain are final, immutable, and settled autonomously. You acknowledge the systemic risks of software bugs, network congestion, and decentralized smart contract constraints.</p>
                </div>
              </div>
            )}

            {isEnterprise && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-white font-bold text-base flex items-center gap-2 mb-2"><FileText className="w-4 h-4 text-indigo-400" /> 1. Unconditional Payment Obligation</h4>
                  <p>The obligated Corporate Buyer agrees that verification and approval of invoices uploaded by supplier SMEs represent an absolute and unconditional promise to pay the invoice amount on the maturity date directly to the protocol's clearing pool.</p>
                </div>
                <div className="pt-4">
                  <h4 className="text-white font-bold text-base flex items-center gap-2 mb-2"><FileText className="w-4 h-4 text-indigo-400" /> 2. Smart Settlement Routing</h4>
                  <p>You agree to permit the automated clearing of invoice obligations through modern RTGS, NEFT, or smart contract routes to avoid manual settlement processing delays and secure lower financing rates for your supply chain.</p>
                </div>
              </div>
            )}
            
            <div className="pt-4 text-[12px] text-slate-500 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-400 flex-shrink-0" />
              <span>End of FlowCapital Protocol Agreement v2.26</span>
            </div>
          </div>

          {/* User scroll warning */}
          {!hasScrolledToBottom && (
            <div className="mb-4 py-2.5 px-4 bg-amber-500/10 border border-amber-500/20 text-amber-300 rounded-xl text-xs flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 animate-bounce" />
              <span>Please scroll to the very bottom of the document to unlock the checkbox.</span>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex flex-col gap-4">
            <label className={`flex items-start gap-3 cursor-pointer ${hasScrolledToBottom ? 'opacity-100' : 'opacity-40 pointer-events-none'} transition-opacity duration-300`}>
              <input 
                type="checkbox"
                checked={acceptedCheckbox}
                disabled={!hasScrolledToBottom}
                onChange={(e) => setAcceptedCheckbox(e.target.checked)}
                className="mt-1 w-4.5 h-4.5 rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-slate-900 cursor-pointer"
              />
              <span className="text-xs md:text-sm text-slate-300 leading-tight select-none">
                I have carefully read, understood, and agreed to be legally bound by the FlowCapital Terms of Service, Dynamic Risk scoring disclosures, and Smart Contract execution parameters.
              </span>
            </label>

            <Button
              onClick={handleAcceptTerms}
              disabled={!acceptedCheckbox || !hasScrolledToBottom}
              className={`w-full h-12 rounded-xl text-sm font-bold transition-all mt-2 ${
                acceptedCheckbox && hasScrolledToBottom 
                ? "bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white shadow-[0_0_20px_rgba(56,189,248,0.45)] cursor-pointer" 
                : "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
              }`}
            >
              Sign Agreement & Unlock Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
