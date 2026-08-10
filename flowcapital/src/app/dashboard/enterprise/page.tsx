"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Network, Building2, UploadCloud, Globe2, Activity, Zap, ChevronRight, BarChart3, Database, Trash2, CheckCircle, XCircle, Loader2, Wifi, Download, CreditCard, Landmark, X, CheckCircle2, IndianRupee, ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { getSocket } from "@/lib/socket";

// ── Status badge helper ──────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    PENDING_VERIFICATION: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
    ACCEPTED:             "bg-blue-500/15 text-blue-400 border-blue-500/30",
    FUNDED:               "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    SETTLED:              "bg-purple-500/15 text-purple-400 border-purple-500/30",
    TOKENIZED:            "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
  };
  return (
    <Badge variant="outline" className={`text-[10px] font-bold uppercase tracking-wider ${map[status] ?? "bg-secondary text-muted-foreground"}`}>
      {status === "PENDING_VERIFICATION" ? "Pending" : status.replace("_", " ")}
    </Badge>
  );
}

export default function EnterpriseDashboard() {
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [actionLoading, setActionLoading] = useState<Record<string, 'tokenize' | null>>({});
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [connected, setConnected] = useState(false);

  // ── Settlement Modal State ─────────────────────────────────────────────────
  const [settleInvoice, setSettleInvoice] = useState<any | null>(null);
  const [settleMethod, setSettleMethod] = useState<'wallet' | 'razorpay'>('razorpay');
  const [settling, setSettling] = useState(false);
  const [settleSuccess, setSettleSuccess] = useState(false);

  // ── Razorpay CDN Loader ────────────────────────────────────────────────────
  const loadRazorpay = () =>
    new Promise<boolean>((resolve) => {
      if ((window as any).Razorpay) return resolve(true);
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchData = useCallback(async () => {
    try {
      const token = localStorage.getItem("flowcapital_token");
      const headers = { Authorization: `Bearer ${token}` };
      const [invRes, transRes] = await Promise.all([
        fetch("/api/invoices", { headers }),
        fetch("/api/payment/transactions", { headers })
      ]);
      if (invRes.ok) setInvoices(await invRes.json());
      if (transRes.ok) setTransactions(await transRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Socket.IO real-time listeners ─────────────────────────────────────────
  useEffect(() => {
    fetchData();
    const socket = getSocket();

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    // New invoice uploaded by SME → appears instantly
    socket.on("invoice_created", (invoice: any) => {
      setInvoices(prev => {
        if (prev.find(i => i.id === invoice.id)) return prev;
        return [invoice, ...prev];
      });
      showToast(`📄 New invoice from ${invoice.buyer} — ₹${invoice.amount.toLocaleString()}`, "success");
    });

    // Someone else accepted → update badge + disable buttons
    socket.on("invoice_accepted", (invoice: any) => {
      setInvoices(prev => prev.map(i => i.id === invoice.id ? { ...i, ...invoice } : i));
      setActionLoading(prev => ({ ...prev, [invoice.id]: null }));
    });

    // Invoice deleted elsewhere
    socket.on("invoice_deleted", ({ id }: { id: string }) => {
      setInvoices(prev => prev.filter(i => i.id !== id));
    });

    // Invoice settled (by corporate buyer) → update status to SETTLED in real-time
    socket.on("invoice_settled", ({ invoiceId }: { invoiceId: string }) => {
      setInvoices(prev => prev.map(i => i.id === invoiceId ? { ...i, status: 'SETTLED' } : i));
      showToast("✅ Invoice settled! Investor ROI disbursed.", "success");
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("invoice_created");
      socket.off("invoice_accepted");
      socket.off("invoice_deleted");
      socket.off("invoice_settled");
    };
  }, [fetchData]);

  // ── Tokenize ───────────────────────────────────────
  const handleTokenize = async (id: string) => {
    setActionLoading(prev => ({ ...prev, [id]: 'tokenize' }));
    try {
      const token = localStorage.getItem("flowcapital_token");
      const res = await fetch(`/api/invoices/${id}/tokenize`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const updated = await res.json();
        setInvoices(prev => prev.map(i => i.id === id ? { ...i, ...updated } : i));
        showToast("✅ Invoice tokenized successfully!", "success");
      } else {
        const err = await res.json();
        showToast(err.error || "Failed to tokenize invoice", "error");
      }
    } catch {
      showToast("Server connection failed", "error");
    } finally {
      setActionLoading(prev => ({ ...prev, [id]: null }));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Permanently delete this invoice?")) return;
    try {
      const token = localStorage.getItem("flowcapital_token");
      const res = await fetch(`/api/invoices/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setInvoices(invoices.filter(i => i.id !== id));
        showToast("Invoice deleted", "success");
      }
    } catch { showToast("Delete failed", "error"); }
  };

  // ── Settlement Handler ──────────────────────────────────────────────────
  const handleSettle = async () => {
    if (!settleInvoice) return;
    setSettling(true);
    try {
      const token = localStorage.getItem("flowcapital_token");

      if (settleMethod === 'razorpay') {
        const loaded = await loadRazorpay();
        if (!loaded) { showToast("Razorpay gateway failed to load.", "error"); setSettling(false); return; }

        // Create secure Razorpay order on backend
        const orderRes = await fetch("/api/payment/create-razorpay-order", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ amount: settleInvoice.amount }),
        });
        const order = await orderRes.json();
        if (!orderRes.ok) throw new Error(order.error || "Could not create Razorpay order");

        const options = {
          key: "rzp_test_SdwRb176sqLQ69",
          amount: order.amount,
          currency: order.currency,
          name: "FlowCapital Invoice Settlement",
          description: `Settling invoice for ${settleInvoice.buyer} — ₹${settleInvoice.amount.toLocaleString()}`,
          order_id: order.id,
          handler: async () => {
            // Payment captured — now settle on ledger
            const res = await fetch("/api/payment/settle", {
              method: "POST",
              headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({ invoiceId: settleInvoice.id }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Settlement failed");
            setSettleSuccess(true);
            setInvoices(prev => prev.map(i => i.id === settleInvoice.id ? { ...i, status: 'SETTLED' } : i));
            setSettling(false);
          },
          theme: { color: "#6366f1" },
          modal: { ondismiss: () => setSettling(false) },
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.on("payment.failed", () => { showToast("Payment failed or cancelled.", "error"); setSettling(false); });
        rzp.open();
        return;
      }

      // Corporate Wallet settlement
      const res = await fetch("/api/payment/settle", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ invoiceId: settleInvoice.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Settlement failed");
      setSettleSuccess(true);
      setInvoices(prev => prev.map(i => i.id === settleInvoice.id ? { ...i, status: 'SETTLED' } : i));
    } catch (err: any) {
      showToast(err.message || "Settlement failed", "error");
    } finally {
      setSettling(false);
    }
  };

  const handleDownloadReport = async () => {
    const token = localStorage.getItem("flowcapital_token");
    const res = await fetch("/api/reports/invoices", {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = "invoices_report.csv"; a.click();
      URL.revokeObjectURL(url);
    }
  };

  const totalVolume = invoices.reduce((acc, i) => acc + i.amount, 0);
  const activeVendors = new Set(invoices.map(i => i.buyer)).size;
  const pendingCount = invoices.filter(i => i.status === "PENDING_VERIFICATION").length;
  const acceptedCount = invoices.filter(i => i.status === "ACCEPTED" || i.status === "FUNDED").length;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } }
  };
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.45 } }
  };

  return (
    <div className="space-y-8 max-w-[1400px] mx-auto min-h-screen relative pb-20">
      {/* Background glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[150px] pointer-events-none" />
      <div className="absolute top-[30%] right-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-500/10 blur-[150px] pointer-events-none" />

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -40, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -40, x: "-50%" }}
            className={`fixed top-6 left-1/2 z-[100] px-6 py-3 rounded-xl text-sm font-semibold shadow-2xl border backdrop-blur-xl ${
              toast.type === "error"
                ? "bg-red-500/20 border-red-500/30 text-red-300"
                : "bg-emerald-500/20 border-emerald-500/30 text-emerald-300"
            }`}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div initial="hidden" animate="visible" variants={containerVariants} className="space-y-8 z-10 relative">
        
        {/* Header */}
        <motion.div variants={itemVariants} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-gradient-to-r from-secondary/80 to-background/20 p-6 rounded-3xl border border-border/50 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-foreground to-foreground/70">
                Global Operations Matrix
              </h1>
              <div className="flex items-center gap-3 mt-1">
                <p className="text-muted-foreground text-sm">Nexus Corporation</p>
                <div className={`flex items-center gap-1.5 text-xs font-medium ${connected ? "text-emerald-400" : "text-red-400"}`}>
                  <Wifi className="w-3 h-3" />
                  {connected ? "Live" : "Reconnecting..."}
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-3 flex-wrap">
            <Button variant="outline" onClick={handleDownloadReport} className="border-indigo-500/30 hover:bg-indigo-500/10 gap-2">
              <Download className="w-4 h-4 text-indigo-400" />
              Export CSV
            </Button>
          </div>
        </motion.div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { title: "Working Capital Deployed", value: `₹${totalVolume.toLocaleString()}`, change: "+12.4%", trend: "up", icon: Activity, color: "text-indigo-400" },
            { title: "Active Vendor Programs",   value: activeVendors.toString(),          change: "+45",    trend: "up", icon: Network,   color: "text-cyan-400" },
            { title: "Pending Verification",      value: pendingCount.toString(),           change: "Live",   trend: "up", icon: Zap,       color: "text-yellow-400" },
            { title: "Accepted & Funded",         value: acceptedCount.toString(),          change: "Funded", trend: "up", icon: Globe2,    color: "text-emerald-400" }
          ].map((stat, idx) => (
            <motion.div key={idx} variants={itemVariants}>
              <Card className="glass-card h-full border-border/50 bg-secondary/20 relative overflow-hidden group hover:border-indigo-500/50 transition-all duration-500">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-white/5 to-transparent rounded-bl-full pointer-events-none" />
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className={`p-3 rounded-xl bg-background/50 border border-border/50 shadow-inner ${stat.color}`}>
                      <stat.icon className="w-5 h-5" />
                    </div>
                    <Badge variant="outline" className="text-emerald-400 border-emerald-400/20 bg-emerald-400/10 text-[10px]">
                      {stat.change}
                    </Badge>
                  </div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">{stat.title}</p>
                  <h3 className="text-3xl font-black tracking-tight">{stat.value}</h3>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Verification Queue — THE CORE REAL-TIME TABLE */}
        <motion.div variants={itemVariants}>
          <Card className="glass-card border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle className="text-xl flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    {pendingCount > 0 && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75" />}
                    <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${pendingCount > 0 ? "bg-yellow-400" : "bg-emerald-400"}`} />
                  </span>
                  Invoice Verification Queue
                </CardTitle>
                <CardDescription>
                  Invoices assigned to your organization
                </CardDescription>
              </div>
              <Badge className="bg-yellow-500/10 text-yellow-400 border-yellow-500/30">
                {pendingCount} Pending
              </Badge>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex justify-center items-center h-40">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/30 hover:bg-transparent">
                      <TableHead className="w-[100px]">Invoice ID</TableHead>
                      <TableHead>Buyer / Vendor</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Risk</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-center">Actions</TableHead>
                      <TableHead className="w-[50px]" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoices.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center h-32 text-muted-foreground">
                          No invoices yet. They will appear here in real-time when SMEs upload them.
                        </TableCell>
                      </TableRow>
                    ) : invoices.map((inv) => {
                      const canTokenize = inv.status === "ACCEPTED";
                      const isLoading = actionLoading[inv.id];
                      return (
                        <motion.tr
                          key={inv.id}
                          layout
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="border-border/10 hover:bg-white/5 transition-colors group"
                        >
                          <TableCell className="font-mono text-xs font-bold text-muted-foreground">
                            {inv.id.substring(0, 8)}
                          </TableCell>
                          <TableCell className="font-semibold">{inv.buyer}</TableCell>
                          <TableCell className="font-mono text-emerald-400 font-bold">
                            ₹{inv.amount.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(inv.dueDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            {inv.riskScore ? (
                              <Badge variant="outline" className={`text-[10px] ${inv.riskScore.category === 'A' ? 'text-emerald-400 border-emerald-400/30' : inv.riskScore.category === 'B' ? 'text-yellow-400 border-yellow-400/30' : 'text-red-400 border-red-400/30'}`}>
                                {inv.riskScore.category} ({inv.riskScore.score})
                              </Badge>
                            ) : (
                              <span className="text-xs text-muted-foreground italic">Scoring...</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={inv.status} />
                          </TableCell>
                          <TableCell>
                            {canTokenize ? (
                              <div className="flex items-center justify-center gap-2">
                                <Button
                                  size="sm"
                                  disabled={!!isLoading}
                                  onClick={() => handleTokenize(inv.id)}
                                  className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 shadow-md shadow-emerald-500/20"
                                >
                                  {isLoading === 'tokenize' ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <CheckCircle className="w-3 h-3" />
                                  )}
                                  Tokenize
                                </Button>
                              </div>
                            ) : inv.status === 'FUNDED' ? (
                              <div className="flex items-center justify-center">
                                <Button
                                  size="sm"
                                  onClick={() => { setSettleInvoice(inv); setSettleSuccess(false); setSettleMethod('razorpay'); }}
                                  className="h-7 text-xs bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white gap-1.5 shadow-md shadow-indigo-500/30"
                                >
                                  <IndianRupee className="w-3 h-3" />
                                  Settle Now
                                </Button>
                              </div>
                            ) : (
                              <div className="flex justify-center">
                                <span className="text-xs text-muted-foreground italic truncate max-w-[120px]">
                                  {inv.status === "PENDING_VERIFICATION" ? "⏳ Awaiting Admin" : inv.status === "TOKENIZED" ? "🪙 Tokenized" : inv.status === "SETTLED" ? "✅ Settled" : "—"}
                                </span>
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <button
                              onClick={() => handleDelete(inv.id)}
                              className="text-muted-foreground hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </TableCell>
                        </motion.tr>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Liquidity Pipeline Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div variants={itemVariants} className="col-span-full lg:col-span-2">
            <Card className="glass-card border-border/50 h-full">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-xl">Liquidity Pipeline</CardTitle>
                    <CardDescription>Real-time volume distributed across vendor tiers</CardDescription>
                  </div>
                  <Button variant="ghost" size="sm" className="gap-1 text-xs">View Full Details <ChevronRight className="w-3 h-3" /></Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[200px] w-full flex items-end gap-2 mt-4 px-2 pb-6 border-b border-border/30 relative">
                  <div className="absolute inset-x-0 bottom-6 top-0 flex flex-col justify-between pointer-events-none">
                    {[1, 2, 3, 4, 5].map(i => <div key={i} className="w-full border-b border-border/10" />)}
                  </div>
                  {[40, 60, 35, 80, 50, 95, 65, 85, 45, 75, 55, 90].map((height, i) => (
                    <div key={i} className="flex-1 flex flex-col justify-end group h-full z-10 relative">
                      <div className="w-full bg-gradient-to-t from-indigo-600/40 to-cyan-400/80 rounded-t-sm transition-all duration-500 group-hover:brightness-125" style={{ height: `${height}%` }}>
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black/80 px-2 py-1 rounded text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                          ₹{(height * 1.5).toFixed(1)}M
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-4 px-2 text-xs text-muted-foreground font-medium uppercase tracking-widest">
                  <span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Risk Summary */}
          <motion.div variants={itemVariants} className="col-span-full lg:col-span-1">
            <Card className="glass-card border-border/50 h-full relative overflow-hidden bg-gradient-to-br from-background via-secondary/20 to-indigo-900/10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[80px] rounded-full" />
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-indigo-400" />
                  Portfolio Breakdown
                </CardTitle>
                <CardDescription>Invoice status distribution</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: "Pending", count: invoices.filter(i => i.status === "PENDING_VERIFICATION").length, color: "bg-yellow-400", total: invoices.length },
                  { label: "Accepted", count: invoices.filter(i => i.status === "ACCEPTED").length, color: "bg-blue-400", total: invoices.length },
                  { label: "Funded", count: invoices.filter(i => i.status === "FUNDED").length, color: "bg-emerald-400", total: invoices.length },
                  { label: "Settled", count: invoices.filter(i => i.status === "SETTLED").length, color: "bg-purple-400", total: invoices.length },
                ].map(item => (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground font-medium">{item.label}</span>
                      <span className="font-bold">{item.count}</span>
                    </div>
                    <Progress
                      value={item.total > 0 ? (item.count / item.total) * 100 : 0}
                      className="h-2 bg-secondary/50"
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>

      </motion.div>

      {/* ── SETTLEMENT MODAL ──────────────────────────────────────────────── */}
      <AnimatePresence>
        {settleInvoice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-md"
            >
              <div className="relative bg-slate-900/95 border border-indigo-500/30 rounded-2xl shadow-2xl shadow-indigo-500/20 overflow-hidden backdrop-blur-xl">
                {/* Ambient glow */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/10 blur-[60px] rounded-full pointer-events-none" />

                {!settleSuccess ? (
                  <div className="relative z-10">
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-slate-800">
                      <div>
                        <h2 className="text-lg font-bold text-white flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                            <IndianRupee className="w-4 h-4 text-white" />
                          </div>
                          Settle Invoice
                        </h2>
                        <p className="text-sm text-slate-400 mt-0.5">{settleInvoice.buyer}</p>
                      </div>
                      <button
                        onClick={() => setSettleInvoice(null)}
                        className="text-slate-500 hover:text-white transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Invoice Breakdown */}
                    <div className="px-6 py-5 space-y-4">
                      <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
                        <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Settlement Breakdown</p>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-400">Invoice Principal</span>
                            <span className="text-white font-mono font-semibold">₹{settleInvoice.amount.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-400">Investor Yield (10% ROI)</span>
                            <span className="text-emerald-400 font-mono font-semibold">₹{(settleInvoice.amount * 0.10).toLocaleString()}</span>
                          </div>
                          <div className="border-t border-slate-800 pt-2 flex justify-between">
                            <span className="text-slate-300 font-semibold">Total Settlement</span>
                            <span className="text-indigo-400 font-mono font-bold text-base">₹{(settleInvoice.amount * 1.10).toLocaleString()}</span>
                          </div>
                        </div>
                        <p className="text-[10px] text-slate-500 border-t border-slate-800 pt-2">
                          On settlement, investor capital + 10% ROI is distributed to all token holders instantly.
                        </p>
                      </div>

                      {/* Payment Method */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Settlement Method</label>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { key: 'razorpay', label: 'Razorpay', sublabel: 'UPI / Card / Netbanking', icon: <CreditCard className="w-4 h-4" /> },
                            { key: 'wallet', label: 'Corp. Wallet', sublabel: 'Instant deduction', icon: <Landmark className="w-4 h-4" /> },
                          ].map(({ key, label, sublabel, icon }) => (
                            <button
                              key={key}
                              onClick={() => setSettleMethod(key as any)}
                              className={`flex flex-col items-center gap-1 p-3 rounded-xl border text-xs font-medium transition-all ${
                                settleMethod === key
                                  ? 'bg-indigo-500/15 border-indigo-500/60 text-indigo-300'
                                  : 'bg-slate-950/50 border-slate-800 hover:bg-slate-800/50 text-slate-400'
                              }`}
                            >
                              {icon}
                              <span className="font-bold">{label}</span>
                              <span className="text-[10px] opacity-70">{sublabel}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Security badge */}
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20 text-xs text-emerald-400">
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>256-bit TLS encrypted · Razorpay PCI-DSS Level 1 certified</span>
                      </div>

                      {/* Actions */}
                      <div className="grid grid-cols-2 gap-3">
                        <Button
                          variant="outline"
                          onClick={() => setSettleInvoice(null)}
                          className="border-slate-700 text-slate-400 hover:text-white"
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleSettle}
                          disabled={settling}
                          className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold shadow-lg shadow-indigo-500/25 border-none"
                        >
                          {settling ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              {settleMethod === 'razorpay' ? 'Pay via Razorpay' : 'Settle via Wallet'}
                              <ArrowRight className="w-4 h-4 ml-1" />
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Success State */
                  <div className="relative z-10 flex flex-col items-center justify-center py-12 px-6 text-center space-y-4">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                      className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500/20 to-indigo-500/20 border border-emerald-500/30 flex items-center justify-center"
                    >
                      <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                    </motion.div>
                    <div>
                      <h3 className="text-xl font-black text-white">Invoice Settled!</h3>
                      <p className="text-sm text-slate-400 mt-2 max-w-xs">
                        ₹{(settleInvoice.amount * 1.10).toLocaleString()} has been disbursed. All investors received their principal + 10% ROI in real-time.
                      </p>
                    </div>
                    <Button
                      onClick={() => setSettleInvoice(null)}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white px-8"
                    >
                      Back to Dashboard
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
