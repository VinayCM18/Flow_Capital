"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BrainCircuit, Blocks, Zap, ShieldCheck, CheckCircle2, TrendingUp, HelpCircle, ArrowRight, DollarSign, Clock, ShieldAlert } from "lucide-react";
import { UserGuideModal } from "@/components/user-guide-modal";
import { Chatbot } from "@/components/chatbot";

const WORDS = [
  { first: "Instant", second: "Liquidity", firstColor: "text-[#38bdf8]", secondColor: "from-blue-500 via-indigo-400 to-indigo-600 shadow-blue-500/20" },
  { first: "AI-Powered", second: "Capital", firstColor: "text-emerald-400", secondColor: "from-emerald-500 via-teal-400 to-teal-600 shadow-teal-500/20" },
  { first: "On-Demand", second: "Cashflow", firstColor: "text-violet-400", secondColor: "from-violet-500 via-purple-400 to-fuchsia-600 shadow-purple-500/20" },
  { first: "Frictionless", second: "Funding", firstColor: "text-amber-400", secondColor: "from-amber-500 via-orange-400 to-rose-600 shadow-orange-500/20" }
];

const MOCK_PARTNERS = [
  "Reliance Industries", "Tata Group", "Infosys", "Wipro", "Mahindra", "Adani Group",
  "Reliance Industries", "Tata Group", "Infosys", "Wipro", "Mahindra", "Adani Group",
  "Reliance Industries", "Tata Group", "Infosys", "Wipro", "Mahindra", "Adani Group"
];

const MOCK_LIVE_EVENTS = [
  { id: 1, type: "TOKENIZED", label: "Invoice #FC-4821 Tokenized", amount: "₹18,40,000", time: "Just now", status: "low" },
  { id: 2, type: "FUNDED", label: "Invoice #FC-9024 Funded by Pool A", amount: "₹45,00,000", time: "2m ago", status: "low" },
  { id: 3, type: "SETTLED", label: "Invoice #FC-7104 Fully Settled", amount: "₹8,20,000", time: "8m ago", status: "med" },
  { id: 4, type: "AI_SCORED", label: "Invoice #FC-3915 Analyzed: AAA Rating", amount: "₹34,10,000", time: "14m ago", status: "low" },
  { id: 5, type: "TOKENIZED", label: "Invoice #FC-1284 Tokenized", amount: "₹12,00,000", time: "22m ago", status: "high" }
];

export default function Home() {
  const [index, setIndex] = useState(0);
  const [amount, setAmount] = useState(1500000); // 15 Lakhs default
  const [days, setDays] = useState(45); // 45 days default
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [liveEvents, setLiveEvents] = useState(MOCK_LIVE_EVENTS);
  const [openGuide, setOpenGuide] = useState(false);
  const [openChatbot, setOpenChatbot] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingText, setLoadingText] = useState("Initializing secure nodes...");

  useEffect(() => {
    const texts = [
      "Initializing secure compliance nodes...",
      "Syncing liquidity pool indices...",
      "Reconciling ledger hashes...",
      "Ready."
    ];
    
    let textIdx = 0;
    const textInterval = setInterval(() => {
      if (textIdx < texts.length - 1) {
        textIdx++;
        setLoadingText(texts[textIdx]);
      }
    }, 600);

    const timer = setTimeout(() => {
      setLoading(false);
    }, 2500);

    return () => {
      clearInterval(textInterval);
      clearTimeout(timer);
    };
  }, []);

  // Parameter detection on load to open User Guide, safely cleaning URL query
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("guide") === "true") {
        setOpenGuide(true);
        // Clear search query param without page reload
        const newUrl = window.location.pathname;
        window.history.replaceState({ path: newUrl }, "", newUrl);
      }
    }
  }, []);

  // Listen to Navbar custom instant guide triggers
  useEffect(() => {
    const handleOpenGuide = () => setOpenGuide(true);
    window.addEventListener("open-user-guide", handleOpenGuide);
    return () => {
      window.removeEventListener("open-user-guide", handleOpenGuide);
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % WORDS.length);
    }, 3800);
    return () => clearInterval(interval);
  }, []);

  // Simulate dynamic updating of live events ticker
  useEffect(() => {
    const interval = setInterval(() => {
      const id = Math.floor(Math.random() * 10000);
      const randomValue = Math.floor(Math.random() * 45 + 5) * 100000;
      const formattedAmount = `₹${randomValue.toLocaleString()}`;
      const newEvent = {
        id,
        type: Math.random() > 0.5 ? "FUNDED" : "TOKENIZED",
        label: `Invoice #FC-${Math.floor(Math.random() * 9000 + 1000)} ${Math.random() > 0.5 ? "Funded" : "Tokenized"}`,
        amount: formattedAmount,
        time: "Just now",
        status: Math.random() > 0.6 ? "med" : "low"
      };

      setLiveEvents((prev) => [newEvent, ...prev.slice(0, 4)]);
    }, 9000);
    return () => clearInterval(interval);
  }, []);

  // Compute invoice discounts
  const platformFeeRate = amount > 2500000 ? 0.012 : 0.018;
  const platformFee = amount * platformFeeRate;
  const daysAdjustment = days / 365;
  const discountRate = days < 30 ? 0.08 : days < 60 ? 0.105 : 0.125;
  const discountCharged = amount * discountRate * daysAdjustment;
  const cashAdvanced = amount * 0.90;
  const totalPayout = cashAdvanced - platformFee - discountCharged;
  const effectiveAPY = (discountCharged / amount) * (365 / days) * 100;

  const getRiskCategory = () => {
    if (amount > 3500000 && days > 75) return { rating: "Grade B (Medium Risk)", color: "text-amber-400" };
    if (amount > 4500000 || days > 80) return { rating: "Grade C (High Risk)", color: "text-rose-400" };
    return { rating: "Grade A (Low Risk)", color: "text-emerald-400" };
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5 } }
  };

  return (
    <AnimatePresence mode="wait">
      {loading ? (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05, transition: { duration: 0.8, ease: [0.43, 0.13, 0.23, 0.96] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#020617] text-white select-none overflow-hidden"
        >
          {/* Ambient Glow */}
          <div className="absolute w-[80vw] h-[80vw] rounded-full bg-blue-500/10 blur-[130px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
          
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: [0.95, 1.02, 1], opacity: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="relative flex flex-col items-center gap-6"
          >
            {/* Pulsing Outer Rings */}
            <div className="absolute inset-0 -m-8 rounded-full border border-blue-500/5 animate-ping duration-1000"></div>
            <div className="absolute inset-0 -m-4 rounded-full border border-sky-500/10 animate-pulse"></div>

            <div className="relative group p-1.5">
              <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-r from-blue-500 via-sky-400 to-indigo-500 opacity-40 blur-2xl animate-pulse"></div>
              <img
                src="/logo.png"
                alt="FlowCapital Logo"
                className="relative w-28 h-28 rounded-[2rem] object-cover border border-white/20 shadow-2xl"
              />
            </div>
            
            <div className="text-center mt-4 space-y-2">
              <h2 className="text-2xl font-black tracking-widest bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent uppercase">
                FlowCapital
              </h2>
              <p className="text-[10px] tracking-[0.2em] font-mono text-slate-500 animate-pulse">
                {loadingText}
              </p>
            </div>
          </motion.div>
        </motion.div>
      ) : (
        <motion.div
          key="main-content"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="min-h-screen bg-[#020617] text-white relative overflow-hidden bg-grid-pattern"
        >
          
          {/* Premium Slow-Moving Ambient Glowing Orbs */}
          <div className="absolute top-[-10%] left-[-15%] w-[45vw] h-[45vw] rounded-full bg-blue-500/10 blur-[130px] animate-orb-1 pointer-events-none"></div>
          <div className="absolute bottom-[-15%] right-[-15%] w-[50vw] h-[50vw] rounded-full bg-teal-500/10 blur-[140px] animate-orb-2 pointer-events-none"></div>
          <div className="absolute top-[35%] left-[45%] w-[30vw] h-[30vw] rounded-full bg-purple-500/5 blur-[120px] pointer-events-none"></div>

          <Navbar />

          {/* Premium Floating Side Logo Badge */}
          <motion.div
            initial={{ x: 120, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 1.0, type: "spring", stiffness: 70 }}
            className="fixed right-4 bottom-6 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-40 flex flex-col items-center gap-2 p-3 sm:p-4 rounded-3xl border border-white/10 bg-[#030712]/75 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.55)] max-w-[100px] sm:max-w-[125px] text-center select-none cursor-pointer hover:scale-[1.04] transition-all group"
            onClick={() => setOpenChatbot(prev => !prev)}
          >
            <div className="relative">
              <div className="absolute -inset-1.5 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 opacity-25 group-hover:opacity-100 blur transition duration-500"></div>
              <img 
                src="/logo.png" 
                alt="FlowCapital 3D Logo" 
                className="relative w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl object-cover border border-white/10 shadow-lg group-hover:rotate-6 transition-transform duration-300"
              />
            </div>
            <div className="space-y-0.5">
              <span className="text-[8px] sm:text-[10px] uppercase font-black tracking-widest text-[#38bdf8] block">Autonomous</span>
              <span className="text-[6px] sm:text-[8px] uppercase font-extrabold text-slate-500 block">Factoring Node</span>
            </div>
          </motion.div>

      <main className="pt-28 pb-16">
        {/* Hero Section */}
        <section className="container mx-auto px-4 pt-24 pb-12 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-5xl mx-auto space-y-10"
          >
            {/* 3D Floating Hero Logo Header */}
            <div className="flex justify-center mb-6">
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                className="relative group p-1"
              >
                <div className="absolute -inset-2 rounded-3xl bg-gradient-to-r from-blue-500 via-sky-400 to-indigo-500 opacity-30 group-hover:opacity-90 blur-xl transition duration-500"></div>
                <img 
                  src="/logo.png" 
                  alt="FlowCapital 3D Logo" 
                  className="relative w-24 h-24 rounded-3xl object-cover border border-white/15 shadow-2xl"
                />
              </motion.div>
            </div>

            {/* Minimalist Capsule Badge */}
            <div className="inline-block">
              <Badge variant="outline" className="px-5 py-1.5 text-[10px] uppercase font-black tracking-[0.2em] rounded-full border-blue-500/35 bg-blue-950/20 text-[#38bdf8] shadow-[0_0_15px_rgba(56,189,248,0.15)] select-none">
                Flow Protocol v2 is live
              </Badge>
            </div>
            
            {/* dynamic cycling titles */}
            <h1 className="text-5xl md:text-8xl font-extrabold tracking-tight text-white leading-[1.08] min-h-[3.3em] md:min-h-[3.5em] select-none flex flex-col justify-center items-center">
              <div>Unlock</div>
              <div className="h-[2.2em] flex flex-col items-center justify-start relative w-full overflow-hidden mt-1 pb-2">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={index}
                    initial={{ y: 55, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -55, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 90, damping: 18 }}
                    className="absolute flex flex-col items-center w-full"
                  >
                    <span className={`${WORDS[index].firstColor} font-black transition-colors duration-500`}>
                      {WORDS[index].first}
                    </span>
                    <span className={`bg-gradient-to-r ${WORDS[index].secondColor} bg-clip-text text-transparent font-black block mt-2 filter drop-shadow-[0_4px_15px_rgba(59,130,246,0.3)]`}>
                      {WORDS[index].second}
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="mt-2">From Your Invoices.</div>
            </h1>
            
            <p className="text-sm md:text-base text-slate-400 max-w-xl mx-auto leading-relaxed font-medium">
              AI + Blockchain powered financing marketplace. Turn your unpaid invoices into capital instantly, while investors earn stable yields.
            </p>
            
            {/* Interactive 3D Glowing Option Cards */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-10 max-w-4xl mx-auto">
              
              {/* SME/MSME Blinking Card Button */}
              <Link href="/login?role=SME" className="w-full sm:w-80">
                <button className="w-full bg-gradient-to-r from-[#4f46e5] to-[#3b82f6] hover:from-[#4338ca] hover:to-[#2563eb] text-white rounded-[2.25rem] p-6 h-28 text-center flex flex-col items-center justify-center gap-1 border border-blue-400/30 shadow-[0_0_30px_rgba(59,130,246,0.3)] transition-all duration-300 transform hover:scale-[1.03] animate-blink animate-shimmer cursor-pointer relative overflow-hidden">
                  <span className="text-2xl font-extrabold tracking-wide">SME/MSME</span>
                  <span className="text-[10px] uppercase font-black tracking-[0.12em] text-white/95">SME FACTORING</span>
                </button>
              </Link>

              {/* Corporate Card Button */}
              <Link href="/login?role=ENTERPRISE" className="w-full sm:w-80">
                <button className="w-full bg-[#080c14]/90 hover:bg-[#0c121e]/90 text-white rounded-[2.25rem] p-6 h-28 text-center flex flex-col items-center justify-center gap-1 border border-[#1e293b] shadow-lg transition-all duration-300 transform hover:scale-[1.03] hover:border-white/10 hover:animate-shimmer cursor-pointer relative overflow-hidden">
                  <span className="text-2xl font-extrabold tracking-wide">CORPORATE</span>
                  <span className="text-[10px] uppercase font-black tracking-[0.12em] text-slate-400">SUPPLY CHAIN FINANCE</span>
                </button>
              </Link>

              {/* Investor Solid Card Button */}
              <Link href="/login?role=INVESTOR" className="w-full sm:w-80">
                <button className="w-full bg-white hover:bg-slate-50 text-slate-950 rounded-[2.25rem] p-6 h-28 text-center flex flex-col items-center justify-center gap-1 shadow-2xl transition-all duration-300 transform hover:scale-[1.03] border border-white hover:animate-shimmer cursor-pointer relative overflow-hidden">
                  <span className="text-2xl font-extrabold tracking-wide">INVESTOR</span>
                  <span className="text-[10px] uppercase font-black tracking-[0.12em] text-slate-600">EARN STABLE YIELDS</span>
                </button>
              </Link>
            </div>

            {/* Interactive User Guide Quick CTA */}
            <div className="pt-10 flex justify-center">
              <button 
                onClick={() => setOpenGuide(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-blue-500/35 bg-blue-950/20 text-[#38bdf8] text-xs font-black uppercase tracking-widest hover:bg-blue-950/45 hover:border-blue-400/60 hover:text-white transition-all duration-300 transform hover:scale-[1.04] shadow-[0_0_20px_rgba(56,189,248,0.15)] hover:shadow-[0_0_30px_rgba(56,189,248,0.25)] cursor-pointer select-none"
              >
                <HelpCircle className="h-4.5 w-4.5 animate-bounce text-blue-400" />
                <span>Explore Interactive User Guide Hub</span>
              </button>
            </div>
          </motion.div>
        </section>

        {/* Credibility Logo Marquee (Fills empty horizontal space dynamically) */}
        <section className="py-12 border-y border-white/5 bg-[#030712]/10 overflow-hidden relative select-none">
          <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#020617] to-transparent z-10 pointer-events-none"></div>
          <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#020617] to-transparent z-10 pointer-events-none"></div>
          
          <div className="flex animate-marquee gap-16 items-center">
            {MOCK_PARTNERS.map((name, i) => (
              <span key={`${name}${i}`} className="text-slate-600 font-bold text-sm md:text-base uppercase tracking-widest hover:text-slate-400 transition-colors cursor-default whitespace-nowrap">
                {name}
              </span>
            ))}
          </div>
        </section>

        {/* Stats Section with Hairline grid borders */}
        <section className="container mx-auto px-4 py-16 relative z-10 bg-[#030712]/30 backdrop-blur-sm border-b border-white/5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-white/5">
            <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="p-4 group cursor-default">
              <h3 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-sky-300 mb-2 transition-transform duration-300 group-hover:scale-105">₹4,000Cr+</h3>
              <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider group-hover:text-slate-200 transition-colors">Total Liquidity Provided</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="p-4 group cursor-default">
              <h3 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-300 mb-2 transition-transform duration-300 group-hover:scale-105">&lt; 3s</h3>
              <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider group-hover:text-slate-200 transition-colors">Average Funding Time</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="p-4 group cursor-default">
              <h3 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 mb-2 transition-transform duration-300 group-hover:scale-105">90 → 0</h3>
              <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider group-hover:text-slate-200 transition-colors">Days to Receive Payment</p>
            </motion.div>
          </div>
        </section>



        {/* Features Section */}
        <section id="features" className="container mx-auto px-4 py-24 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-5xl font-extrabold mb-4 text-white">The Future of Factoring</h2>
            <p className="text-slate-400 max-w-xl mx-auto font-medium text-sm">We combine artificial intelligence for instant risk assessment with blockchain smart contracts for trustless settlement.</p>
          </div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            <motion.div variants={itemVariants}>
              <Card className="bg-[#0b0f19]/40 border-white/5 h-full transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_10px_30px_rgba(59,130,246,0.1)] hover:border-blue-500/30 group">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-4 text-blue-400 group-hover:scale-110 group-hover:bg-blue-500/20 transition-all">
                    <BrainCircuit className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold mb-2 text-white group-hover:text-[#38bdf8] transition-colors">AI Risk Scoring</h3>
                  <p className="text-slate-400 text-xs leading-relaxed font-medium">Our ML models analyze financials in seconds to assign dynamic risk scores and dynamic pricing.</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div variants={itemVariants}>
              <Card className="bg-[#0b0f19]/40 border-white/5 h-full transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_10px_30px_rgba(20,184,166,0.1)] hover:border-teal-500/30 group">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-teal-500/10 flex items-center justify-center mb-4 text-teal-400 group-hover:scale-110 group-hover:bg-teal-500/20 transition-all">
                    <Blocks className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold mb-2 text-white group-hover:text-teal-300 transition-colors">Invoice Tokenization</h3>
                  <p className="text-slate-400 text-xs leading-relaxed font-medium">Invoices are converted to composable fractional NFTs or ERC-20s for highly liquid marketplace trading.</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div variants={itemVariants}>
              <Card className="bg-[#0b0f19]/40 border-white/5 h-full transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_10px_30px_rgba(168,85,247,0.1)] hover:border-purple-500/30 group">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center mb-4 text-purple-400 group-hover:scale-110 group-hover:bg-purple-500/20 transition-all">
                    <Zap className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold mb-2 text-white group-hover:text-purple-300 transition-colors">Instant Funding</h3>
                  <p className="text-slate-400 text-xs leading-relaxed font-medium">Once uploaded, approved invoices are funded via automated liquidity pools within seconds.</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div variants={itemVariants}>
              <Card className="bg-[#0b0f19]/40 border-white/5 h-full transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_10px_30px_rgba(16,185,129,0.1)] hover:border-emerald-500/30 group">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4 text-emerald-400 group-hover:scale-110 group-hover:bg-emerald-500/20 transition-all">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold mb-2 text-white group-hover:text-emerald-300 transition-colors">Smart Settlement</h3>
                  <p className="text-slate-400 text-xs leading-relaxed font-medium">Payments are routed and settled programmatically on-chain with zero counterparty risk.</p>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="container mx-auto px-4 py-24 relative z-10">
           <div className="bg-[#0b0f19]/20 rounded-3xl p-8 md:p-16 border border-white/5">
             <div className="text-center mb-16">
               <h2 className="text-3xl md:text-5xl font-extrabold mb-4 text-white">How It Works</h2>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-start text-center relative">
               {/* Connecting line for desktop */}
               <div className="hidden md:block absolute top-[20%] left-[10%] right-[10%] h-[1px] bg-gradient-to-r from-blue-500/0 via-blue-500/25 to-blue-500/0 -z-10"></div>
               
               {[
                 { step: "01", title: "Upload Invoice", desc: "SME connects ERP or uploads an invoice." },
                 { step: "02", title: "AI Analysis", desc: "Instant credit scoring & limits." },
                 { step: "03", title: "Tokenization", desc: "Minted on-chain as yield asset." },
                 { step: "04", title: "Funded", desc: "Investors fund the pool instantly." },
                 { step: "05", title: "Settlement", desc: "Auto-repayment on due date." }
               ].map((item, index) => (
                 <motion.div 
                   key={index}
                   initial={{ opacity: 0, y: 20 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   viewport={{ once: true }}
                   transition={{ delay: index * 0.12 }}
                   className="flex flex-col items-center group cursor-default"
                 >
                   <div className="w-16 h-16 rounded-2xl bg-[#020617] border border-white/10 flex items-center justify-center text-lg font-black text-blue-400 mb-4 shadow-xl transition-all group-hover:scale-110 group-hover:border-blue-500/50">
                     {item.step}
                   </div>
                   <h4 className="font-bold text-sm text-white mb-2 group-hover:text-blue-300 transition-colors">{item.title}</h4>
                   <p className="text-xs text-slate-400 font-medium leading-relaxed">{item.desc}</p>
                 </motion.div>
               ))}
             </div>
           </div>
        </section>

        {/* Option 1: Premium Animated Capital Flow Visual */}
        <section className="container mx-auto px-4 py-16 relative z-10">
          <div className="max-w-5xl mx-auto bg-[#0b0f19]/35 border border-white/5 rounded-3xl p-8 md:p-16 backdrop-blur-md relative overflow-hidden">
            
            {/* Decorative Background grid orbs specifically for visual alignment */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-blue-500/10 blur-[100px] pointer-events-none"></div>

            <div className="text-center mb-16 relative z-10">
              <Badge className="bg-blue-500/10 text-[#38bdf8] border-blue-500/20 mb-3 px-3 py-1 text-[10px] uppercase font-bold tracking-widest">Protocol Architecture</Badge>
              <h2 className="text-3xl md:text-5xl font-extrabold text-white">Dynamic Flow of Capital</h2>
              <p className="text-slate-400 text-sm max-w-xl mx-auto mt-2">
                Watch how FlowCapital tokenizes real-world trade receivables and routes liquidity instantly on-chain.
              </p>
            </div>

            {/* Interactive Visual Playground */}
            <div className="relative min-h-[400px] flex flex-col md:flex-row justify-between items-center gap-12 md:gap-4 mt-8">
              
              {/* SVG Paths representing flowing channels */}
              <div className="absolute inset-0 hidden md:block pointer-events-none">
                <svg className="w-full h-full min-h-[400px]" viewBox="0 0 800 400" fill="none">
                  {/* Channel 1: SME to Escrow (Invoices) */}
                  <path d="M 180,260 Q 250,140 370,110" stroke="rgba(56, 189, 248, 0.15)" strokeWidth="3" strokeDasharray="6 6" />
                  
                  {/* Channel 2: Escrow to Investors (Yield Tokens) */}
                  <path d="M 430,110 Q 550,140 620,260" stroke="rgba(168, 85, 247, 0.15)" strokeWidth="3" strokeDasharray="6 6" />
                  
                  {/* Channel 3: Investors to SME (Direct Payout) */}
                  <path d="M 590,290 L 210,290" stroke="rgba(34, 211, 238, 0.15)" strokeWidth="3" strokeDasharray="6 6" />

                  {/* Animated particles flowing */}
                  <motion.circle r="5" fill="#38bdf8" filter="drop-shadow(0 0 8px #38bdf8)">
                    <animateMotion dur="4s" repeatCount="indefinite" path="M 180,260 Q 250,140 370,110" />
                  </motion.circle>

                  <motion.circle r="5" fill="#a855f7" filter="drop-shadow(0 0 8px #a855f7)">
                    <animateMotion dur="4.5s" repeatCount="indefinite" path="M 430,110 Q 550,140 620,260" />
                  </motion.circle>

                  <motion.circle r="6" fill="#22d3ee" filter="drop-shadow(0 0 10px #22d3ee)">
                    <animateMotion dur="3.5s" repeatCount="indefinite" path="M 590,290 L 210,290" />
                  </motion.circle>
                </svg>
              </div>

              {/* Node 1: SME / MSME (Left) */}
              <motion.div 
                whileHover={{ scale: 1.05, borderColor: "rgba(59,130,246,0.3)" }}
                className="w-full md:w-64 bg-[#020617]/80 rounded-2xl border border-white/5 p-6 shadow-xl relative z-10 transition-all text-center group cursor-default"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mx-auto mb-4 text-blue-400 group-hover:bg-blue-500/20 transition-all">
                   <Blocks className="h-6 w-6" />
                </div>
                <h4 className="font-extrabold text-white text-base">SME Factoring Node</h4>
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                  Uploads invoice ledger data. Receives immediate working capital funded on-chain.
                </p>
                <div className="mt-4 pt-3 border-t border-white/5 text-[10px] text-blue-400 font-bold uppercase tracking-wider">
                  1. Submits Invoices
                </div>
              </motion.div>

              {/* Node 2: Smart Contract Escrow Hub (Top Center) */}
              <motion.div 
                whileHover={{ scale: 1.05, borderColor: "rgba(20,184,166,0.3)" }}
                className="w-full md:w-64 bg-[#020617]/80 rounded-2xl border border-white/5 p-6 shadow-xl relative z-10 transition-all text-center group cursor-default md:-mt-32"
              >
                <div className="w-12 h-12 rounded-xl bg-teal-500/10 flex items-center justify-center mx-auto mb-4 text-teal-400 group-hover:bg-teal-500/20 transition-all">
                  <BrainCircuit className="h-6 w-6" />
                </div>
                <h4 className="font-extrabold text-white text-base">Escrow Oracle Hub</h4>
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                  Tokenizes real receivables into fractional yield contracts & calculates auto-repayment.
                </p>
                <div className="mt-4 pt-3 border-t border-white/5 text-[10px] text-teal-400 font-bold uppercase tracking-wider">
                  2. Mints Yield Assets
                </div>
              </motion.div>

              {/* Node 3: Capital Providers / Investors (Right) */}
              <motion.div 
                whileHover={{ scale: 1.05, borderColor: "rgba(168,85,247,0.3)" }}
                className="w-full md:w-64 bg-[#020617]/80 rounded-2xl border border-white/5 p-6 shadow-xl relative z-10 transition-all text-center group cursor-default"
              >
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center mx-auto mb-4 text-purple-400 group-hover:bg-purple-500/20 transition-all">
                  <Zap className="h-6 w-6" />
                </div>
                <h4 className="font-extrabold text-white text-base">Investor Pools</h4>
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                  Provides pool liquidity. Earns robust APY collateralized 1-to-1 by certified buyer receivables.
                </p>
                <div className="mt-4 pt-3 border-t border-white/5 text-[10px] text-purple-400 font-bold uppercase tracking-wider">
                  3. Claims APY Yield
                </div>
              </motion.div>

            </div>

          </div>
        </section>

        {/* Investor Section */}
        <section id="investors" className="container mx-auto px-4 py-24 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }}>
              <Badge className="bg-blue-500/10 text-[#38bdf8] border-blue-500/20 mb-4 px-3 py-1 text-[10px] uppercase font-black tracking-wider">For Capital Providers</Badge>
              <h2 className="text-4xl md:text-5xl font-extrabold mb-6 leading-tight text-white">Access Institutional Grade <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-sky-300 font-black">Yield</span></h2>
              <p className="text-slate-400 font-medium mb-8 leading-relaxed text-sm">
                Join a decentralized marketplace where you can fund individual invoices or join diversified liquidity pools. Earn predictable returns backed by real-world trade receivables.
              </p>
              <ul className="space-y-4 mb-8">
                {[
                  "8-15% Targeted APY",
                  "Fully collateralized by invoices",
                  "AI-powered real-time risk scoring",
                  "Instant liquidity via secondary markets"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 font-semibold text-xs text-slate-300">
                    <CheckCircle2 className="h-5 w-5 text-teal-400" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/register?role=INVESTOR">
                <Button className="bg-[#0284c7] hover:bg-[#0369a1] text-white rounded-xl px-8 h-12 text-xs font-bold uppercase tracking-wider shadow-lg shadow-sky-500/25">
                  Start Investing Today
                </Button>
              </Link>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} className="relative group">
               <div className="aspect-square rounded-3xl bg-[#0b0f19]/30 border border-white/5 p-8 flex items-center justify-center transition-all duration-500 group-hover:border-blue-500/20 group-hover:shadow-[0_20px_50px_rgba(59,130,246,0.1)]">
                  <div className="w-full h-full relative">
                     <div className="absolute inset-x-0 bottom-0 top-1/2 bg-gradient-to-t from-blue-600/10 to-transparent rounded-b-2xl"></div>
                     <TrendingUp className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 text-blue-500 opacity-10 transition-transform duration-700 group-hover:scale-110 group-hover:rotate-6" />
                     <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300 transition-all duration-500 group-hover:scale-105">12.5%</span>
                        <span className="text-xs font-bold uppercase tracking-widest text-slate-500 mt-2">Average Investor APY</span>
                     </div>
                  </div>
               </div>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
      <UserGuideModal isOpen={openGuide} onClose={() => setOpenGuide(false)} />
      <Chatbot isOpen={openChatbot} onClose={() => setOpenChatbot(false)} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
