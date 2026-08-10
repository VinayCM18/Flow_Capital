"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle, XCircle, BadgeCheck, FileText, AlertCircle, RefreshCw, Clock, Building2, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface PendingInvoice {
  id: string;
  amount: number;
  buyerName: string;
  gstNumber: string | null;
  imageUrl: string | null;
  status: string;
  createdAt: string;
  owner: { id: string; email: string; name: string; companyName: string };
  riskScore?: { score: number; category: string } | null;
}

export default function AdminInvoices() {
  const [pendingInvoices, setPendingInvoices] = useState<PendingInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("flowcapital_token");
      const res = await fetch("/api/invoices/admin/pending", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setPendingInvoices(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInvoices();
    const interval = setInterval(fetchInvoices, 15000);
    return () => clearInterval(interval);
  }, [fetchInvoices]);

  const handleAction = async (invoiceId: string, action: "APPROVE" | "REJECT") => {
    if (!confirm(`${action} this invoice?`)) return;
    setProcessingId(invoiceId);
    try {
      const token = localStorage.getItem("flowcapital_token");
      const res = await fetch("/api/invoices/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ invoiceId, action }),
      });
      const data = await res.json();
      if (res.ok) { 
        if (action === "APPROVE") {
          alert(`Invoice successfully approved!\n\nReference ID: ${data.approvalId || "N/A"}\nEmail Verification Status: Confirmed & Notified`);
        } else {
          alert("Invoice successfully rejected.");
        }
        fetchInvoices(); 
      }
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
            <BadgeCheck className="w-8 h-8 text-amber-500" /> Invoice Verification Queue
          </h1>
          <p className="text-slate-400 mt-1">Review SME invoice submissions to authorize marketplace listing.</p>
        </div>
        <Button variant="outline" onClick={fetchInvoices} className="bg-slate-900 border-slate-700 text-slate-300">
          <RefreshCw className="w-4 h-4 mr-2" /> Refresh
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-amber-500" /></div>
      ) : pendingInvoices.length === 0 ? (
        <Card className="bg-slate-900/50 border-slate-800 border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-emerald-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Queue is Empty</h3>
            <p className="text-slate-400">All SME invoices have been processed and verified.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          <AnimatePresence>
            {pendingInvoices.map((inv) => (
              <motion.div key={inv.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }}>
                <Card className="bg-slate-900/80 border-slate-800 overflow-hidden relative group">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-500" />
                  <div className="flex flex-col lg:flex-row items-stretch">
                    
                    {/* Left Info Section */}
                    <div className="flex-1 p-6 flex flex-col justify-between">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-[10px] tracking-wider uppercase">Pending Review</Badge>
                            <Badge className="bg-slate-800 text-slate-300 border-slate-700 text-[10px] flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {hoursElapsed(inv.createdAt)}h ago
                            </Badge>
                          </div>
                          <h2 className="text-2xl font-bold text-white">{inv.buyerName}</h2>
                          <div className="flex items-center gap-3 text-sm text-slate-400 mt-2">
                            <span className="flex items-center gap-1"><Building2 className="w-4 h-4" /> {inv.owner?.companyName}</span>
                            <span className="flex items-center gap-1"><User className="w-4 h-4" /> {inv.owner?.email}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-slate-500 uppercase tracking-widest mb-1">Amount</p>
                          <p className="text-3xl font-black text-amber-400">₹{inv.amount.toLocaleString()}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mt-4 p-4 rounded-lg bg-slate-950/50 border border-slate-800">
                        <div>
                          <p className="text-[10px] text-slate-500 uppercase mb-1">GST Number</p>
                          <p className="font-mono text-slate-300">{inv.gstNumber || <span className="italic text-rose-400">Missing</span>}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-500 uppercase mb-1">AI Risk Score</p>
                          {inv.riskScore ? (
                            <div className="flex items-center gap-2">
                              <span className={`font-mono font-bold ${inv.riskScore.score >= 80 ? 'text-emerald-400' : inv.riskScore.score >= 60 ? 'text-amber-400' : 'text-rose-400'}`}>
                                {inv.riskScore.score}/100
                              </span>
                              <Badge className="bg-slate-800 text-slate-300">Cat {inv.riskScore.category}</Badge>
                            </div>
                          ) : (
                            <p className="text-slate-500 text-sm italic">Evaluated upon approval</p>
                          )}
                        </div>
                      </div>
                      
                      {!inv.gstNumber && (
                        <div className="mt-4 flex items-center gap-2 text-xs text-rose-400 bg-rose-500/10 p-3 rounded-lg border border-rose-500/20">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          Requires strict manual verification due to missing GST number.
                        </div>
                      )}
                    </div>

                    {/* Right Action Section */}
                    <div className="w-full lg:w-72 border-t lg:border-t-0 lg:border-l border-slate-800 bg-slate-900/40 p-6 flex flex-col gap-4">
                      {inv.imageUrl ? (
                        <a href={inv.imageUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full p-4 rounded-xl border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 transition-colors">
                          <FileText className="w-5 h-5" /> View Uploaded Document
                        </a>
                      ) : (
                        <div className="flex items-center justify-center gap-2 w-full p-4 rounded-xl border border-slate-800 bg-slate-950 text-slate-500">
                          <AlertCircle className="w-5 h-5" /> No Document Uploaded
                        </div>
                      )}
                      
                      <div className="flex-1 flex flex-col justify-end gap-3 mt-4">
                        <Button
                          onClick={() => handleAction(inv.id, "APPROVE")}
                          disabled={processingId !== null}
                          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-6"
                        >
                          {processingId === inv.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle className="w-5 h-5 mr-2" /> Approve Invoice</>}
                        </Button>
                        <Button
                          onClick={() => handleAction(inv.id, "REJECT")}
                          disabled={processingId !== null}
                          variant="outline"
                          className="w-full border-rose-500/30 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 py-6"
                        >
                          <XCircle className="w-5 h-5 mr-2" /> Reject
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
