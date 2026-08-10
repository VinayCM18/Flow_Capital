"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, BrainCircuit, Blocks, Zap, ShieldCheck, CheckCircle2, 
  ArrowRight, DollarSign, Clock, ShieldAlert, Play, 
  UploadCloud, Award, Users, BarChart3, Settings, HelpCircle 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = "sme" | "enterprise" | "investor" | "admin";

export function UserGuideModal({ isOpen, onClose }: UserGuideModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>("sme");

  // Lock scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 overflow-hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-[#020617]/90 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="relative w-full max-w-6xl h-[85vh] min-h-[500px] flex flex-col md:flex-row rounded-3xl border border-white/10 bg-[#090f1e]/95 text-white shadow-2xl overflow-hidden z-10"
        >
          {/* Close button top right */}
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-white/5 hover:bg-white/15 transition-all z-20 cursor-pointer"
            aria-label="Close Guide"
          >
            <X className="h-5 w-5" />
          </button>

          {/* SIDEBAR NAVIGATION */}
          <div className="w-full md:w-80 bg-[#060a13] p-6 border-b md:border-b-0 md:border-r border-white/5 flex flex-col justify-between shrink-0">
            <div>
              {/* App logo brand */}
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <span className="text-white font-bold text-sm">F</span>
                </div>
                <div>
                  <h3 className="font-extrabold text-sm tracking-tight text-white leading-none">FlowCapital</h3>
                  <span className="text-[9px] text-[#38bdf8] uppercase tracking-wider font-semibold">Interactive Guide Hub</span>
                </div>
              </div>

              <p className="text-xs text-slate-400 font-medium leading-relaxed mb-6">
                Explore how FlowCapital covers every aspect of factoring, supply chain finance, and on-chain yield. Click through the roles below to test live simulators.
              </p>

              {/* Sidebar Tabs */}
              <nav className="flex flex-row md:flex-col overflow-x-auto md:overflow-x-visible gap-2 pb-2 md:pb-0">
                <TabButton 
                  label="SME Factoring" 
                  description="Working Capital Solution"
                  icon={<Blocks className="h-4 w-4" />}
                  isActive={activeTab === "sme"}
                  onClick={() => setActiveTab("sme")}
                  colorClass="border-blue-500/30 text-blue-400 bg-blue-500/5 hover:bg-blue-500/10"
                />
                <TabButton 
                  label="Enterprise SCF" 
                  description="Supply Chain Optimizer"
                  icon={<BrainCircuit className="h-4 w-4" />}
                  isActive={activeTab === "enterprise"}
                  onClick={() => setActiveTab("enterprise")}
                  colorClass="border-teal-500/30 text-teal-400 bg-teal-500/5 hover:bg-teal-500/10"
                />
                <TabButton 
                  label="Investor Pools" 
                  description="Predicatable High-Yield"
                  icon={<Zap className="h-4 w-4" />}
                  isActive={activeTab === "investor"}
                  onClick={() => setActiveTab("investor")}
                  colorClass="border-purple-500/30 text-purple-400 bg-purple-500/5 hover:bg-purple-500/10"
                />
                <TabButton 
                  label="Admin Control" 
                  description="Governance & Telemetry"
                  icon={<Settings className="h-4 w-4" />}
                  isActive={activeTab === "admin"}
                  onClick={() => setActiveTab("admin")}
                  colorClass="border-amber-500/30 text-amber-400 bg-amber-500/5 hover:bg-amber-500/10"
                />
              </nav>
            </div>

            {/* Micro Metric Telemetry status inside guide */}
            <div className="hidden md:block pt-4 border-t border-white/5">
              <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                <span>Oracle Status: Online</span>
              </div>
            </div>
          </div>

          {/* MAIN CONTENT WORKSPACE */}
          <div className="flex-1 p-6 md:p-10 overflow-y-auto flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.25 }}
                className="flex-1 flex flex-col justify-between"
              >
                {activeTab === "sme" && <SmeAspectGuide />}
                {activeTab === "enterprise" && <EnterpriseAspectGuide />}
                {activeTab === "investor" && <InvestorAspectGuide />}
                {activeTab === "admin" && <AdminAspectGuide />}
              </motion.div>
            </AnimatePresence>

            {/* Bottom Disclaimer */}
            <div className="mt-8 pt-4 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
              <span className="text-[10px] text-slate-500 font-medium">
                FlowCapital v2 protocol smart contracts are audited by CertiK & OpenZeppelin.
              </span>
              <div className="flex gap-4">
                <button 
                  onClick={onClose}
                  className="text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Close Guide
                </button>
                <button 
                  onClick={() => {
                    onClose();
                    window.location.href = "/register";
                  }}
                  className="text-xs font-bold text-[#38bdf8] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Join Protocol <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

// Side tab button wrapper
interface TabButtonProps {
  label: string;
  description: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
  colorClass: string;
}

function TabButton({ label, description, icon, isActive, onClick, colorClass }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-3.5 rounded-2xl border flex items-center gap-3 transition-all duration-300 transform select-none cursor-pointer ${
        isActive 
          ? `${colorClass} shadow-[0_4px_15px_rgba(59,130,246,0.05)] border-current` 
          : "border-white/5 hover:border-white/15 hover:bg-white/5 text-slate-400 hover:text-white"
      }`}
    >
      <div className={`p-2 rounded-xl transition-all ${
        isActive ? "bg-white/10 text-white" : "bg-white/5 text-slate-500"
      }`}>
        {icon}
      </div>
      <div>
        <h4 className="font-extrabold text-sm leading-tight">{label}</h4>
        <span className="text-[10px] text-slate-500 font-semibold">{description}</span>
      </div>
    </button>
  );
}

/* =========================================================================
   1. SME ASPECT GUIDE & SIMULATOR
   ========================================================================= */
function SmeAspectGuide() {
  const [invoiceAmount, setInvoiceAmount] = useState(2000000); // 20 Lakhs
  const [termDays, setTermDays] = useState(45); // 45 days
  const [uploadStep, setUploadStep] = useState<"idle" | "parsing" | "scoring" | "tokenizing" | "success">("idle");
  const [progress, setProgress] = useState(0);

  // Compute pricing values dynamically
  const platformFeeRate = invoiceAmount > 3000000 ? 0.012 : 0.018;
  const platformFee = invoiceAmount * platformFeeRate;
  const discountRate = termDays < 30 ? 0.085 : termDays < 60 ? 0.105 : 0.125;
  const discountCharged = invoiceAmount * discountRate * (termDays / 365);
  const cashAdvanced = invoiceAmount * 0.90;
  const netPayout = cashAdvanced - platformFee - discountCharged;

  // Grade decision
  const getRiskScore = () => {
    if (invoiceAmount > 5000000 && termDays > 60) return { grade: "Grade B", rating: "Moderate Risk", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" };
    if (invoiceAmount > 8000000 || termDays > 80) return { grade: "Grade C", rating: "High Risk", color: "text-rose-400 bg-rose-500/10 border-rose-500/20" };
    return { grade: "Grade A", rating: "Low Risk", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" };
  };

  const risk = getRiskScore();

  // Run upload simulator
  const startSimulation = () => {
    setUploadStep("parsing");
    setProgress(15);
    
    setTimeout(() => {
      setUploadStep("scoring");
      setProgress(50);
    }, 1200);

    setTimeout(() => {
      setUploadStep("tokenizing");
      setProgress(80);
    }, 2400);

    setTimeout(() => {
      setUploadStep("success");
      setProgress(100);
    }, 3600);
  };

  const resetSimulation = () => {
    setUploadStep("idle");
    setProgress(0);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Badge className="bg-blue-500/15 text-blue-400 border-blue-500/20 hover:bg-blue-500/15 mb-2 px-3 py-1 font-bold text-[10px] uppercase tracking-wider">
          SME Factoring Aspect
        </Badge>
        <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white leading-tight">
          SME Factoring: Unlocking Frozen Invoice Capital
        </h2>
        <p className="text-slate-400 text-sm mt-1 max-w-3xl">
          MSMEs suffer from 90-day payment cycles. FlowCapital acts as a decentralized factoring agent, allowing businesses to link invoices, run real-time credit scoring, and mint them into immediate liquid pools in minutes.
        </p>
      </div>

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Aspect Explanations */}
        <div className="lg:col-span-5 space-y-4">
          <h4 className="font-extrabold text-sm text-slate-300 uppercase tracking-wider">Protocol Pipeline</h4>
          
          <StepCard 
            step="01" 
            title="ERP & Invoice Syncing" 
            desc="SMEs securely connect their existing ERP accounts (like Tally or Zoho) or drag-and-drop digital PDF invoices."
          />
          <StepCard 
            step="02" 
            title="Instant Machine Learning Assessment" 
            desc="Our credit score engine analyzes buyer balance sheets, historic invoice clearing rates, and current macro risks to score the invoice."
          />
          <StepCard 
            step="03" 
            title="On-Chain Tokenization" 
            desc="Approved invoices are fractionalized into composable ERC-20 factoring pools. Institutional and retail liquidity pools fill them automatically."
          />
        </div>

        {/* Live Simulator Widget */}
        <div className="lg:col-span-7 bg-[#0b0f19]/80 border border-white/5 rounded-3xl p-6 shadow-xl relative overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-blue-500/5 blur-[50px] pointer-events-none"></div>
          
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-extrabold text-sm text-slate-200 flex items-center gap-1.5">
              <UploadCloud className="h-4 w-4 text-blue-400" />
              Factoring & Tokenization Playground
            </h4>
            <Badge variant="outline" className="text-[10px] border-slate-700 bg-slate-900/50">Interactive Simulator</Badge>
          </div>

          {uploadStep === "idle" ? (
            <div className="space-y-6">
              {/* Slider 1: Amount */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400 font-semibold">Invoice Face Value</span>
                  <span className="text-blue-400 font-extrabold">₹{invoiceAmount.toLocaleString()}</span>
                </div>
                <input 
                  type="range" 
                  min="500000" 
                  max="10000000" 
                  step="100000"
                  value={invoiceAmount}
                  onChange={(e) => setInvoiceAmount(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500" 
                />
              </div>

              {/* Slider 2: Duration */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400 font-semibold">Payment Net Terms</span>
                  <span className="text-blue-400 font-extrabold">{termDays} Days</span>
                </div>
                <input 
                  type="range" 
                  min="15" 
                  max="90" 
                  step="5"
                  value={termDays}
                  onChange={(e) => setTermDays(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500" 
                />
              </div>

              {/* Computations Grid */}
              <div className="grid grid-cols-2 gap-3 p-4 bg-slate-950/40 rounded-2xl border border-white/5 text-xs font-semibold">
                <div className="space-y-1">
                  <span className="text-slate-500 block">AI Risk Assessment</span>
                  <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded border font-bold ${risk.color}`}>
                    {risk.grade} • {risk.rating}
                  </span>
                </div>
                <div className="space-y-1 text-right">
                  <span className="text-slate-500 block">Cash Advance (90%)</span>
                  <span className="text-slate-300 font-black">₹{cashAdvanced.toLocaleString()}</span>
                </div>
                <div className="space-y-1 pt-2 border-t border-white/5">
                  <span className="text-slate-500 block">Charges (Discount + Fee)</span>
                  <span className="text-rose-400 font-bold">₹{Math.round(platformFee + discountCharged).toLocaleString()}</span>
                </div>
                <div className="space-y-1 text-right pt-2 border-t border-white/5">
                  <span className="text-slate-500 block">Estimated SME Payout</span>
                  <span className="text-emerald-400 font-black">₹{Math.round(netPayout).toLocaleString()}</span>
                </div>
              </div>

              <Button 
                onClick={startSimulation}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl h-11 text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Simulate Factoring Pipeline
              </Button>
            </div>
          ) : (
            <div className="space-y-6 min-h-[220px] flex flex-col justify-between">
              {/* Progress Indicator */}
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-400 uppercase tracking-wider">
                    {uploadStep === "parsing" && "1. Syncing & Extracting Data..."}
                    {uploadStep === "scoring" && "2. Executing AI Scoring Oracle..."}
                    {uploadStep === "tokenizing" && "3. Minting Factoring Pool Asset..."}
                    {uploadStep === "success" && "Pipeline Execution Successful!"}
                  </span>
                  <span className="text-blue-400">{progress}%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-500"
                  />
                </div>
              </div>

              {/* Action Log Console */}
              <div className="bg-slate-950 p-4 rounded-xl border border-white/5 font-mono text-[10px] text-slate-400 space-y-1.5 h-28 overflow-y-auto">
                <div className="text-blue-500 font-bold">{`> Initiating factoring flow for Invoice #FC-9824`}</div>
                {progress >= 15 && <div className="text-slate-400">{`  ✔ Document extraction success: Face value ₹${invoiceAmount.toLocaleString()}`}</div>}
                {progress >= 50 && (
                  <>
                    <div className="text-slate-400">{`  ✔ Running deep buyer-behavior analysis matrix`}</div>
                    <div className={`font-bold ${risk.color.split(" ")[0]}`}>{`  ✔ Score Assigned: ${risk.grade} (${risk.rating})`}</div>
                  </>
                )}
                {progress >= 80 && (
                  <>
                    <div className="text-slate-400">{`  ✔ Formulating parameters: Term = ${termDays} days`}</div>
                    <div className="text-purple-400">{`  ✔ Deploying on-chain Smart Contract Escrow...`}</div>
                  </>
                )}
                {progress >= 100 && (
                  <div className="text-emerald-400 font-bold">{`✔ Success: ERC-20 receivable asset minted & placed to pool!`}</div>
                )}
              </div>

              {uploadStep === "success" ? (
                <div className="flex gap-3">
                  <Button 
                    onClick={resetSimulation}
                    variant="outline"
                    className="flex-1 border-white/10 hover:bg-white/5 text-white rounded-xl h-10 text-xs font-semibold cursor-pointer"
                  >
                    Factor Another Invoice
                  </Button>
                  <Button 
                    onClick={() => window.location.href = "/register?role=SME"}
                    className="flex-1 bg-blue-600 hover:bg-blue-500 text-white rounded-xl h-10 text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Open Live Account
                  </Button>
                </div>
              ) : (
                <div className="text-center text-[10px] text-slate-500 font-semibold animate-pulse py-2">
                  Processing transactions securely on the Sepolia-Arbitrum Layer-2 node...
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   2. ENTERPRISE SCF ASPECT GUIDE & SIMULATOR
   ========================================================================= */
function EnterpriseAspectGuide() {
  const [autoEarlyPay, setAutoEarlyPay] = useState(true);
  const [dpoExtension, setDpoExtension] = useState(90);

  // Computed metrics
  const workingCapitalSavings = Math.round((dpoExtension - 60) * 1.5 * 100) / 100;
  const supplierDiscountRate = autoEarlyPay ? "2.1%" : "0.0%";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Badge className="bg-teal-500/15 text-teal-400 border-teal-500/20 hover:bg-teal-500/15 mb-2 px-3 py-1 font-bold text-[10px] uppercase tracking-wider">
          Enterprise SCF Aspect
        </Badge>
        <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white leading-tight">
          Enterprise: Supply Chain Finance & Treasury Health
        </h2>
        <p className="text-slate-400 text-sm mt-1 max-w-3xl">
          Anchor corporate buyers can streamline invoice settlements for hundreds of Tier-1 and Tier-2 suppliers without depleting their own treasury cash. FlowCapital sets up programmatic credit limits, maximizing Days Payable Outstanding (DPO).
        </p>
      </div>

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Explanations */}
        <div className="lg:col-span-5 space-y-4">
          <h4 className="font-extrabold text-sm text-slate-300 uppercase tracking-wider">Corporate Advantages</h4>
          
          <StepCard 
            step="01" 
            title="Consolidated Supplier Upload" 
            desc="Upload multi-supplier ledger batches. FlowCapital maps the corporate buyer's pre-approved credit rating to discount supplier factoring costs."
          />
          <StepCard 
            step="02" 
            title="Dynamic Early Payment Discounts" 
            desc="Set auto-routing early payout parameters. Suppliers can request early settlements at optimized APRs while you hold onto your cash."
          />
          <StepCard 
            step="03" 
            title="DPO extension with smart limits" 
            desc="Defer final settlements up to 120 days on-chain, funded by institutional yield pools, dramatically expanding corporate Cash Conversion Cycles (CCC)."
          />
        </div>

        {/* Live Simulator Widget */}
        <div className="lg:col-span-7 bg-[#0b0f19]/80 border border-white/5 rounded-3xl p-6 shadow-xl relative overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-teal-500/5 blur-[50px] pointer-events-none"></div>

          <div className="flex justify-between items-center mb-6">
            <h4 className="font-extrabold text-sm text-slate-200 flex items-center gap-1.5">
              <BrainCircuit className="h-4 w-4 text-teal-400" />
              Corporate Treasury Controller Console
            </h4>
            <Badge variant="outline" className="text-[10px] border-slate-700 bg-slate-900/50">Live Configuration</Badge>
          </div>

          <div className="space-y-6">
            {/* Visual Node Diagram */}
            <div className="p-4 bg-slate-950/70 rounded-2xl border border-white/5 relative min-h-[140px] flex items-center justify-between overflow-hidden">
              <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
              
              {/* Anchor Buyer */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-11 h-11 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 shadow-md">
                  <Users className="h-5 w-5" />
                </div>
                <span className="text-[9px] font-bold text-teal-400 mt-2 uppercase tracking-wide">Enterprise</span>
                <span className="text-[8px] text-slate-500 leading-none">Anchor Buyer</span>
              </div>

              {/* Glowing Streamers */}
              <div className="flex-1 relative h-6 mx-4">
                <svg className="w-full h-full" viewBox="0 0 100 20" preserveAspectRatio="none">
                  <path d="M 0,10 L 100,10" stroke={autoEarlyPay ? "rgba(20, 184, 166, 0.4)" : "rgba(255, 255, 255, 0.05)"} strokeWidth="2" strokeDasharray={autoEarlyPay ? "4 2" : "none"} />
                  {autoEarlyPay && (
                    <circle r="3" fill="#14b8a6">
                      <animateMotion dur="2.5s" repeatCount="indefinite" path="M 0,10 L 100,10" />
                    </circle>
                  )}
                </svg>
                {autoEarlyPay && (
                  <span className="absolute left-1/2 top-[-10px] -translate-x-1/2 text-[8px] text-teal-400 font-bold bg-slate-950 px-1 border border-teal-500/20 rounded">
                    Liquidity Flowing
                  </span>
                )}
              </div>

              {/* Tier 1 Supplier */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-11 h-11 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
                  <Blocks className="h-5 w-5" />
                </div>
                <span className="text-[9px] font-bold text-slate-300 mt-2 uppercase tracking-wide">Tier-1 Suppliers</span>
                <span className="text-[8px] text-slate-500 leading-none">Receivables Pool</span>
              </div>
            </div>

            {/* Dashboard Sliders & Controls */}
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-slate-900/40 rounded-xl border border-white/5">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-300 block">Automated Early Settlement</span>
                  <span className="text-[10px] text-slate-500 font-medium">Auto-finance suppliers to secure dynamic early cash discounts</span>
                </div>
                <button
                  onClick={() => setAutoEarlyPay(!autoEarlyPay)}
                  className={`w-11 h-6 rounded-full transition-all relative p-1 cursor-pointer ${
                    autoEarlyPay ? "bg-teal-500" : "bg-slate-800"
                  }`}
                >
                  <motion.div 
                    layout 
                    className="w-4 h-4 bg-white rounded-full" 
                    animate={{ x: autoEarlyPay ? 20 : 0 }} 
                  />
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400 font-semibold">Extend DPO limit (Days Payable Outstanding)</span>
                  <span className="text-teal-400 font-extrabold">{dpoExtension} Days</span>
                </div>
                <input 
                  type="range" 
                  min="60" 
                  max="120" 
                  step="10"
                  value={dpoExtension}
                  onChange={(e) => setDpoExtension(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-teal-500" 
                />
              </div>
            </div>

            {/* Simulated Live KPIs */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
              <div className="p-3 bg-slate-950/40 rounded-xl border border-white/5 space-y-1">
                <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider">Treasury Extension</span>
                <span className="text-teal-400 font-black">+{dpoExtension - 60} Days</span>
              </div>
              <div className="p-3 bg-slate-950/40 rounded-xl border border-white/5 space-y-1">
                <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider">Cash Released</span>
                <span className="text-slate-200 font-black">+{workingCapitalSavings}% WC</span>
              </div>
              <div className="p-3 bg-slate-950/40 rounded-xl border border-white/5 space-y-1">
                <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider">Supplier Discount</span>
                <span className="text-[#38bdf8] font-black">{supplierDiscountRate}</span>
              </div>
            </div>

            <Button 
              onClick={() => window.location.href = "/register?role=ENTERPRISE"}
              className="w-full bg-teal-600 hover:bg-teal-500 text-white rounded-xl h-11 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Deploy Enterprise Supply-Chain Module
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   3. INVESTOR ASPECT GUIDE & SIMULATOR
   ========================================================================= */
function InvestorAspectGuide() {
  const [depositAmount, setDepositAmount] = useState(1000000); // 10 Lakhs
  const [riskProfile, setRiskProfile] = useState<"low" | "mid" | "high">("low");

  // Determine Yield parameters
  const yieldData = {
    low: { apy: 8.5, rating: "Grade A", backing: "100% Core Corporate", collateral: "1.05x Safe" },
    mid: { apy: 11.8, rating: "Grade B", backing: "SME Diversified Pool", collateral: "1.15x Med" },
    high: { apy: 14.5, rating: "Grade C", backing: "High Yield Receivables", collateral: "1.25x Dynamic" }
  }[riskProfile];

  const yearlyInterest = Math.round(depositAmount * (yieldData.apy / 100));
  const monthlyPayout = Math.round(yearlyInterest / 12);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Badge className="bg-purple-500/15 text-purple-400 border-purple-500/20 hover:bg-purple-500/15 mb-2 px-3 py-1 font-bold text-[10px] uppercase tracking-wider">
          Investor Yield Aspect
        </Badge>
        <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white leading-tight">
          Investor: Predicable Real-World Asset (RWA) Yields
        </h2>
        <p className="text-slate-400 text-sm mt-1 max-w-3xl">
          DeFi and retail investors can bypass banks to directly fund high-quality trade invoices. You receive predictively high yield backed 1-to-1 by commercial invoices of verified buyers.
        </p>
      </div>

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Explanations */}
        <div className="lg:col-span-5 space-y-4">
          <h4 className="font-extrabold text-sm text-slate-300 uppercase tracking-wider">Investor Protections</h4>
          
          <StepCard 
            step="01" 
            title="1-to-1 Collateralization" 
            desc="Every pool token issued is backed by physical shipping receipts, verified invoices, and commercial buyer liability contracts."
          />
          <StepCard 
            step="02" 
            title="Diversified Automated Allocation" 
            desc="Funds deposited are routed across hundreds of diverse invoice segments, shielding capital from singular buyer defaults."
          />
          <StepCard 
            step="03" 
            title="Secondary Market Liquidity" 
            desc="Exit your positions early by trading fractionalized invoice NFT tokens on our secondary market AMM pools."
          />
        </div>

        {/* Live Simulator Widget */}
        <div className="lg:col-span-7 bg-[#0b0f19]/80 border border-white/5 rounded-3xl p-6 shadow-xl relative overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-purple-500/5 blur-[50px] pointer-events-none"></div>

          <div className="flex justify-between items-center mb-6">
            <h4 className="font-extrabold text-sm text-slate-200 flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-purple-400" />
              Real-World Asset (RWA) Yield Generator
            </h4>
            <Badge variant="outline" className="text-[10px] border-slate-700 bg-slate-900/50">Return Estimator</Badge>
          </div>

          <div className="space-y-6">
            {/* Input sliders */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 font-semibold">Allocation Size</span>
                <span className="text-purple-400 font-extrabold">₹{depositAmount.toLocaleString()}</span>
              </div>
              <input 
                type="range" 
                min="100000" 
                max="5000000" 
                step="50000"
                value={depositAmount}
                onChange={(e) => setDepositAmount(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500" 
              />
            </div>

            {/* Risk profile toggle cards */}
            <div className="space-y-2">
              <span className="text-xs text-slate-400 font-semibold block">Risk/Reward Portfolio Target</span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setRiskProfile("low")}
                  className={`p-3 rounded-xl border text-center text-xs font-bold flex flex-col justify-center items-center gap-1 cursor-pointer transition-all ${
                    riskProfile === "low" 
                      ? "border-purple-500 bg-purple-500/10 text-white" 
                      : "border-white/5 bg-slate-900/30 text-slate-400 hover:border-white/10"
                  }`}
                >
                  <span>Balanced</span>
                  <span className="text-[10px] text-purple-400 font-extrabold">8.5% APY</span>
                </button>
                <button
                  onClick={() => setRiskProfile("mid")}
                  className={`p-3 rounded-xl border text-center text-xs font-bold flex flex-col justify-center items-center gap-1 cursor-pointer transition-all ${
                    riskProfile === "mid" 
                      ? "border-purple-500 bg-purple-500/10 text-white" 
                      : "border-white/5 bg-slate-900/30 text-slate-400 hover:border-white/10"
                  }`}
                >
                  <span>Moderate</span>
                  <span className="text-[10px] text-purple-400 font-extrabold">11.8% APY</span>
                </button>
                <button
                  onClick={() => setRiskProfile("high")}
                  className={`p-3 rounded-xl border text-center text-xs font-bold flex flex-col justify-center items-center gap-1 cursor-pointer transition-all ${
                    riskProfile === "high" 
                      ? "border-purple-500 bg-purple-500/10 text-white" 
                      : "border-white/5 bg-slate-900/30 text-slate-400 hover:border-white/10"
                  }`}
                >
                  <span>High APY</span>
                  <span className="text-[10px] text-purple-400 font-extrabold">14.5% APY</span>
                </button>
              </div>
            </div>

            {/* Payout metrics */}
            <div className="grid grid-cols-2 gap-3 p-4 bg-slate-950/40 rounded-2xl border border-white/5 text-xs font-semibold">
              <div className="space-y-1">
                <span className="text-slate-500 block">Pool Backing Collateral</span>
                <span className="text-slate-200 font-bold text-xs">{yieldData.backing}</span>
              </div>
              <div className="space-y-1 text-right">
                <span className="text-slate-500 block">Collateral Cushion</span>
                <span className="inline-flex text-[9px] px-1.5 py-0.5 rounded font-black text-purple-400 bg-purple-500/10 border border-purple-500/20 uppercase">
                  {yieldData.collateral}
                </span>
              </div>
              <div className="space-y-1 pt-3 border-t border-white/5">
                <span className="text-slate-500 block">Projected Monthly Yield</span>
                <span className="text-emerald-400 font-black text-sm">₹{monthlyPayout.toLocaleString()} / mo</span>
              </div>
              <div className="space-y-1 text-right pt-3 border-t border-white/5">
                <span className="text-slate-500 block">Annual Net Earnings</span>
                <span className="text-[#38bdf8] font-black text-sm">₹{yearlyInterest.toLocaleString()} / yr</span>
              </div>
            </div>

            <Button 
              onClick={() => window.location.href = "/register?role=INVESTOR"}
              className="w-full bg-purple-600 hover:bg-purple-500 text-white rounded-xl h-11 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Access Active Pools Market
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   4. ADMIN ASPECT GUIDE & SIMULATOR
   ========================================================================= */
function AdminAspectGuide() {
  const [activeTVL, setActiveTVL] = useState(48200000); // 4.82 Cr
  const [pendingQueue, setPendingQueue] = useState([
    { id: "FC-8902", supplier: "Agri-Foods Corp", amount: 1250000, risk: "Grade A", settled: false },
    { id: "FC-3401", supplier: "TechGenix Ltd", amount: 4800000, risk: "Grade B", settled: false }
  ]);
  const [telemetryLogs, setTelemetryLogs] = useState<string[]>([]);
  const [isAuditing, setIsAuditing] = useState(false);

  // Approve a pending invoice
  const approveInvoice = (id: string, amount: number) => {
    const simRefId = Math.random().toString(36).substring(2, 10).toUpperCase();
    setPendingQueue(prev => prev.map(inv => inv.id === id ? { ...inv, settled: true } : inv));
    setActiveTVL(prev => prev + amount);
    setTelemetryLogs(prev => [
      `[Verified] Settlement successfully processed for Invoice #${id}`,
      `[Smart Contract] Dispatched ₹${amount.toLocaleString()} payout escrow`,
      `[Email Dispatch] Verification ID FC-APP-${simRefId} sent (Email Verified: CONFIRMED)`,
      ...prev
    ]);
  };

  // Run audit telemetry
  const runAudit = () => {
    setIsAuditing(true);
    setTelemetryLogs(prev => [`[Audit System] Initializing secure compliance scan...`, ...prev]);
    
    setTimeout(() => {
      setTelemetryLogs(prev => [
        `[Oracle Audit] Rate quotes verify correct discount index of A/B/C pools`,
        `[Collateral Audit] Reserve liquidity ratio locked at 112.4%`,
        ...prev
      ]);
    }, 1000);

    setTimeout(() => {
      setTelemetryLogs(prev => [
        `[Blockchain Telemetry] All transaction hashes reconciled on Sepolia-Arbitrum nodes`,
        `[System State] Platform audit checks successfully signed. Zero critical alerts.`,
        ...prev
      ]);
      setIsAuditing(false);
    }, 2200);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/20 hover:bg-amber-500/15 mb-2 px-3 py-1 font-bold text-[10px] uppercase tracking-wider">
          Admin Governance Aspect
        </Badge>
        <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white leading-tight">
          Admin: Smart Settlement & System Governance
        </h2>
        <p className="text-slate-400 text-sm mt-1 max-w-3xl">
          The administrative module coordinates security parameters, reconciles buyer-escrow settlements, and maintains compliance telemetry logs so that the protocol functions safely without single points of failure.
        </p>
      </div>

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Explanations */}
        <div className="lg:col-span-5 space-y-4">
          <h4 className="font-extrabold text-sm text-slate-300 uppercase tracking-wider">Administrative Coverage</h4>
          
          <StepCard 
            step="01" 
            title="Multi-Sig Invoice Settlement" 
            desc="Ensure invoices undergo automated verification checks alongside physical shipping receipts before pool capital deployment."
          />
          <StepCard 
            step="02" 
            title="Smart Contract Telemetry" 
            desc="Constant oracle health scanning locks rate multipliers to real economic indices, keeping liquidity reserve pools completely secure."
          />
          <StepCard 
            step="03" 
            title="Dynamic Fee Collection" 
            desc="Orchestrates fee deductions (1.2% - 1.8%) safely to govern community treasure storage, keeping secondary APY yield payouts consistent."
          />
        </div>

        {/* Live Simulator Widget */}
        <div className="lg:col-span-7 bg-[#0b0f19]/80 border border-white/5 rounded-3xl p-6 shadow-xl relative overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-amber-500/5 blur-[50px] pointer-events-none"></div>

          <div className="flex justify-between items-center mb-6">
            <h4 className="font-extrabold text-sm text-slate-200 flex items-center gap-1.5">
              <Settings className="h-4 w-4 text-amber-400" />
              Protocol Compliance Control Panel
            </h4>
            <Badge variant="outline" className="text-[10px] border-slate-700 bg-slate-900/50">Admin Console</Badge>
          </div>

          <div className="space-y-6">
            {/* Live TVL Indicator */}
            <div className="p-3 bg-slate-950/65 rounded-xl border border-white/5 flex justify-between items-center text-xs font-bold">
              <span className="text-slate-400 font-semibold">Active Protocol Liquidity (TVL)</span>
              <span className="text-amber-400 font-black text-sm">₹{activeTVL.toLocaleString()}</span>
            </div>

            {/* Pending Invoices Settlement Table */}
            <div className="space-y-2">
              <span className="text-xs font-extrabold text-slate-300 block uppercase tracking-wider">Pending Settlement Queue</span>
              <div className="space-y-2">
                {pendingQueue.map((inv) => (
                  <div key={inv.id} className="p-3 bg-slate-900/40 rounded-xl border border-white/5 flex items-center justify-between text-xs font-semibold">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-300 font-extrabold">Invoice #{inv.id}</span>
                        <span className="text-[9px] px-1 bg-slate-800 text-slate-400 rounded">{inv.risk}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 block">SME: {inv.supplier}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-300 font-bold">₹{inv.amount.toLocaleString()}</span>
                      {inv.settled ? (
                        <span className="text-emerald-400 font-black text-[10px] uppercase">VERIFIED</span>
                      ) : (
                        <button
                          onClick={() => approveInvoice(inv.id, inv.amount)}
                          className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[10px] px-2.5 py-1 rounded-md transition-all cursor-pointer uppercase tracking-wider"
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Telemetry Console */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">System Telemetry Feed</span>
                <button
                  disabled={isAuditing}
                  onClick={runAudit}
                  className="text-[10px] font-black text-amber-400 hover:underline flex items-center gap-1 cursor-pointer disabled:opacity-40"
                >
                  {isAuditing ? "Auditing System..." : "Execute Audit Scan"}
                </button>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-white/5 font-mono text-[9px] text-slate-500 h-24 overflow-y-auto space-y-1 leading-normal">
                {telemetryLogs.length === 0 ? (
                  <div className="text-slate-600 font-bold">{`> Waiting for administrative trigger log data...`}</div>
                ) : (
                  telemetryLogs.map((log, i) => (
                    <div key={i} className={log.includes("[Verified]") ? "text-emerald-400" : log.includes("[System State]") ? "text-amber-400 font-bold" : "text-slate-400"}>
                      {`> ${log}`}
                    </div>
                  ))
                )}
              </div>
            </div>

            <Button 
              onClick={() => window.location.href = "/auth/admin-invite"}
              className="w-full bg-amber-600 hover:bg-amber-500 text-slate-950 rounded-xl h-11 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Open Live Admin Panel
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   GENERIC STEP CARD WRAPPER
   ========================================================================= */
interface StepCardProps {
  step: string;
  title: string;
  desc: string;
}

function StepCard({ step, title, desc }: StepCardProps) {
  return (
    <div className="flex gap-4 items-start group cursor-default">
      <div className="w-10 h-10 rounded-xl bg-slate-950 border border-white/5 text-[#38bdf8] flex items-center justify-center font-black text-xs shrink-0 group-hover:scale-105 group-hover:border-blue-500/20 transition-all">
        {step}
      </div>
      <div>
        <h4 className="font-bold text-sm text-white mb-0.5 group-hover:text-blue-400 transition-colors">{title}</h4>
        <p className="text-xs text-slate-400 leading-relaxed font-semibold">{desc}</p>
      </div>
    </div>
  );
}
