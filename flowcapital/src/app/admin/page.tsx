"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldAlert, BadgeCheck, CreditCard, RefreshCw, Loader2, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

export default function AdminOverview() {
  const [pendingDepositsCount, setPendingDepositsCount] = useState<number | null>(null);
  const [pendingInvoicesCount, setPendingInvoicesCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("flowcapital_token");
      const [depRes, invRes] = await Promise.all([
        fetch("/api/payment/admin/pending-deposits", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/invoices/admin/pending", { headers: { Authorization: `Bearer ${token}` } })
      ]);
      
      if (depRes.ok) {
        const data = await depRes.json();
        setPendingDepositsCount(data.length);
      }
      if (invRes.ok) {
        const data = await invRes.json();
        setPendingInvoicesCount(data.length);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const totalQueue = (pendingDepositsCount || 0) + (pendingInvoicesCount || 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-white flex items-center gap-3">
            <ShieldAlert className="w-9 h-9 text-rose-500" /> Command Center
          </h1>
          <p className="text-slate-400 mt-1">Global verification overview for GST invoices and NEFT proofs.</p>
        </div>
        <Button 
          variant="outline" 
          onClick={fetchData} 
          className="gap-2 bg-slate-900 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />} Refresh
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl">
          <CardContent className="pt-6 flex flex-col items-start gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-rose-500 bg-rose-500/10">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <p className="text-4xl font-black text-white">{loading ? "-" : totalQueue}</p>
              <p className="text-sm text-slate-400 mt-1">Total Actions Required</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardContent className="pt-6 flex flex-col justify-between h-full relative z-10">
            <div className="flex items-start justify-between w-full">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-amber-500 bg-amber-500/10">
                <BadgeCheck className="w-6 h-6" />
              </div>
              <Link href="/admin/invoices">
                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-amber-500 hover:bg-amber-500/10">
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>
            <div className="mt-4">
              <p className="text-4xl font-black text-white">{loading ? "-" : pendingInvoicesCount}</p>
              <p className="text-sm text-slate-400 mt-1">Invoices Awaiting Review</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardContent className="pt-6 flex flex-col justify-between h-full relative z-10">
            <div className="flex items-start justify-between w-full">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-blue-500 bg-blue-500/10">
                <CreditCard className="w-6 h-6" />
              </div>
              <Link href="/admin/payments">
                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-blue-500 hover:bg-blue-500/10">
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>
            <div className="mt-4">
              <p className="text-4xl font-black text-white">{loading ? "-" : pendingDepositsCount}</p>
              <p className="text-sm text-slate-400 mt-1">Payment Proofs Awaiting</p>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="p-6 rounded-xl bg-gradient-to-r from-slate-900 to-slate-900/50 border border-slate-800">
        <h3 className="text-lg font-bold text-white mb-2">Welcome to the Command Center</h3>
        <p className="text-slate-400 text-sm max-w-2xl">
          Use the specialized queues to verify SME invoices and process NEFT investments. Invoices lacking GST auto-verification will require manual validation of the uploaded document. Please process items promptly to maintain platform liquidity.
        </p>
      </div>
    </div>
  );
}
