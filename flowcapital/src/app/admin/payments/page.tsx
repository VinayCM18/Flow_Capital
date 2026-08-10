"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle, XCircle, CreditCard, FileText, AlertCircle, RefreshCw, Clock, Landmark } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface PendingDeposit {
  id: string;
  amount: number;
  utrNumber: string | null;
  proofUrl: string | null;
  method: string | null;
  status: string;
  createdAt: string;
  user: { id: string; email: string; name: string };
}

export default function AdminPayments() {
  const [pendingDeposits, setPendingDeposits] = useState<PendingDeposit[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchDeposits = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("flowcapital_token");
      const res = await fetch("/api/payment/admin/pending-deposits", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setPendingDeposits(await res.json());
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    fetchDeposits();
    const interval = setInterval(fetchDeposits, 15000);
    return () => clearInterval(interval);
  }, [fetchDeposits]);

  const handleAction = async (txId: string, action: "APPROVE" | "REJECT") => {
    if (!confirm(`${action} this transaction?`)) return;
    setProcessingId(txId);
    try {
      const token = localStorage.getItem("flowcapital_token");
      const res = await fetch("/api/payment/verify-deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ transactionId: txId, action }),
      });
      const data = await res.json();
      if (res.ok) { fetchDeposits(); }
      else alert(data.error || "Action failed");
    } catch { alert("Connection failed"); }
    finally { setProcessingId(null); }
  };

  const hoursElapsed = (dateStr: string) => {
    const utcDateStr = dateStr.endsWith('Z') ? dateStr : dateStr + 'Z';
    return Math.max(0, Math.floor((Date.now() - new Date(utcDateStr).getTime()) / 3600000));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-3">
            <CreditCard className="w-8 h-8 text-blue-500" /> Payment Proofs
          </h1>
          <p className="text-slate-400 mt-1">Verify investor NEFT/RTGS deposits to disburse tokens.</p>
        </div>
        <Button variant="outline" onClick={fetchDeposits} className="bg-slate-900 border-slate-700 text-slate-300">
          <RefreshCw className="w-4 h-4 mr-2" /> Refresh
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>
      ) : pendingDeposits.length === 0 ? (
        <Card className="bg-slate-900/50 border-slate-800 border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-blue-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No Pending Proofs</h3>
            <p className="text-slate-400">All NEFT transactions have been reconciled.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          <AnimatePresence>
            {pendingDeposits.map((tx) => {
              const elapsed = hoursElapsed(tx.createdAt);
              const isExpiring = elapsed >= 20;
              const isExpired = elapsed >= 24;

              return (
                <motion.div key={tx.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }}>
                  <Card className={`bg-slate-900/80 overflow-hidden relative group ${isExpired ? 'border-rose-500/50' : 'border-slate-800'}`}>
                    <div className={`absolute left-0 top-0 bottom-0 w-1 ${isExpired ? 'bg-rose-500' : 'bg-blue-500'}`} />
                    <div className="flex flex-col lg:flex-row items-stretch">
                      
                      {/* Left Info Section */}
                      <div className="flex-1 p-6 flex flex-col justify-between">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={`text-[10px] tracking-wider uppercase ${isExpired ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                                {tx.status.replace(/_/g, ' ')}
                              </Badge>
                              <Badge className={`border text-[10px] flex items-center gap-1 ${isExpired ? 'bg-rose-950 border-rose-500/30 text-rose-400' : isExpiring ? 'bg-amber-950 border-amber-500/30 text-amber-400' : 'bg-slate-800 border-slate-700 text-slate-300'}`}>
                                <Clock className="w-3 h-3" /> {isExpired ? "EXPIRED (24h+)" : `${elapsed}h elapsed`}
                              </Badge>
                            </div>
                            <h2 className="text-2xl font-bold text-white">{tx.user?.name}</h2>
                            <p className="text-sm text-slate-400 mt-1">{tx.user?.email}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-slate-500 uppercase tracking-widest mb-1">Deposit Amount</p>
                            <p className="text-3xl font-black text-blue-400">₹{tx.amount.toLocaleString()}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mt-4 p-4 rounded-lg bg-slate-950/50 border border-slate-800">
                          <div>
                            <p className="text-[10px] text-slate-500 uppercase mb-1 flex items-center gap-1"><Landmark className="w-3 h-3" /> UTR / Reference</p>
                            <p className="font-mono text-lg text-slate-200 select-all">{tx.utrNumber || <span className="italic text-slate-600 text-sm">Awaiting investor submission...</span>}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-500 uppercase mb-1">Transfer Method</p>
                            <p className="text-slate-300 font-medium">{tx.method || "NEFT"}</p>
                          </div>
                        </div>
                        
                        {isExpired && (
                          <div className="mt-4 flex items-start gap-2 text-xs text-rose-400 bg-rose-500/10 p-3 rounded-lg border border-rose-500/20">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            24-hour compliance window has lapsed. Rejecting will trigger an automatic account penalty.
                          </div>
                        )}
                      </div>

                      {/* Right Action Section */}
                      <div className="w-full lg:w-72 border-t lg:border-t-0 lg:border-l border-slate-800 bg-slate-900/40 p-6 flex flex-col gap-4">
                        {tx.proofUrl ? (
                          <a href={tx.proofUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full p-4 rounded-xl border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 transition-colors">
                            <FileText className="w-5 h-5" /> View Receipt Document
                          </a>
                        ) : (
                          <div className="flex items-center justify-center gap-2 w-full p-4 rounded-xl border border-slate-800 bg-slate-950 text-slate-500">
                            <Clock className="w-5 h-5" /> Waiting for Receipt
                          </div>
                        )}
                        
                        <div className="flex-1 flex flex-col justify-end gap-3 mt-4">
                          <Button
                            onClick={() => handleAction(tx.id, "APPROVE")}
                            disabled={processingId !== null || !tx.utrNumber}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-6"
                          >
                            {processingId === tx.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle className="w-5 h-5 mr-2" /> Disburse Funds</>}
                          </Button>
                          <Button
                            onClick={() => handleAction(tx.id, "REJECT")}
                            disabled={processingId !== null}
                            variant="outline"
                            className="w-full border-rose-500/30 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 py-6"
                          >
                            <XCircle className="w-5 h-5 mr-2" /> Reject Transaction
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
