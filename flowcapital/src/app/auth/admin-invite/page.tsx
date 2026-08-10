"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, ShieldAlert, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

function AdminInviteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [passkey, setPasskey] = useState("");

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setError("No invite token provided.");
        setVerifying(false);
        return;
      }

      try {
        const res = await fetch(`/api/admin/invite/verify/${token}`);
        const data = await res.json();
        
        if (res.ok && data.valid) {
          setEmail(data.email);
        } else {
          setError(data.error || "Invalid or expired invite link.");
        }
      } catch (err) {
        setError("Failed to verify invite. Please try again.");
      } finally {
        setVerifying(false);
      }
    };

    verifyToken();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/admin-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, email, name, password, passkey })
      });
      
      const data = await res.json();
      
      if (res.ok && data.token) {
        localStorage.setItem("flowcapital_token", data.token);
        localStorage.setItem("flowcapital_user", JSON.stringify({ role: data.user.role, id: data.user.id }));
        alert("Registration Successful! Redirecting to Command Center...");
        window.location.href = "/admin";
      } else {
        alert(data.error || "Registration failed");
      }
    } catch (err) {
      alert("Network error: " + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (verifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <Loader2 className="w-10 h-10 animate-spin text-rose-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
        <Card className="max-w-md w-full bg-slate-900 border-rose-500/30">
          <CardContent className="pt-6 text-center">
            <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Access Denied</h2>
            <p className="text-slate-400 mb-6">{error}</p>
            <Button onClick={() => router.push("/")} variant="outline" className="w-full">Return Home</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-rose-900/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[10%] w-[40%] h-[40%] rounded-full bg-amber-900/10 blur-[120px] pointer-events-none" />
      
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md z-10">
        <Card className="bg-slate-900/80 border-rose-500/20 backdrop-blur-xl shadow-2xl">
          <CardHeader className="text-center space-y-2 pb-6 border-b border-slate-800">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-600 to-amber-500 mx-auto flex items-center justify-center shadow-[0_0_15px_rgba(244,63,94,0.3)] mb-2">
              <ShieldAlert className="w-6 h-6 text-white" />
            </div>
            <CardTitle className="text-2xl font-black text-white">FlowAdmin Setup</CardTitle>
            <CardDescription className="text-rose-400 font-medium">You have been invited to join the system.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Authorized Email</label>
                <div className="relative">
                  <Input type="email" value={email} disabled className="bg-slate-950/50 border-slate-800 text-slate-500 pr-10 h-11" />
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 absolute right-3 top-3.5" />
                </div>
                <p className="text-[10px] text-slate-500">This email has been securely verified by the invite token.</p>
              </div>
              
              <div className="space-y-2 pt-2">
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Full Name</label>
                <Input 
                  required 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="Jane Doe" 
                  className="bg-slate-950 border-slate-800 text-white h-11" 
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Create Password</label>
                <Input 
                  type="password" 
                  required 
                  minLength={8}
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  placeholder="••••••••" 
                  className="bg-slate-950 border-slate-800 text-white h-11" 
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Admin Security Pass Key</label>
                <Input 
                  type="password" 
                  required 
                  value={passkey} 
                  onChange={(e) => setPasskey(e.target.value)} 
                  placeholder="Enter system security passkey" 
                  className="bg-slate-950 border-slate-800 text-white h-11" 
                />
              </div>

              <Button type="submit" disabled={loading} className="w-full h-12 bg-rose-600 hover:bg-rose-500 text-white font-bold mt-6 shadow-[0_0_20px_rgba(225,29,72,0.3)] border border-rose-500/50">
                {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <ShieldAlert className="w-5 h-5 mr-2" />}
                Complete Admin Registration
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default function AdminInvitePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-950"><Loader2 className="w-10 h-10 animate-spin text-rose-500" /></div>}>
      <AdminInviteContent />
    </Suspense>
  );
}
