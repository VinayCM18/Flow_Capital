"use client";

import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2, Send } from "lucide-react";

export default function ContactPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("SME");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !email || !message) {
      alert("Please fill in all mandatory fields.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, role, message })
      });
      const data = await res.json();
      
      if (res.ok) {
        setSubmitted(true);
      } else {
        alert(data.error || "Inquiry dispatch failed. Please try again.");
      }
    } catch (err) {
      alert("Server link down. Please verify your connection.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background relative flex flex-col justify-between">
        <Navbar />
        <main className="flex-1 pt-28 pb-16 container mx-auto px-4 max-w-md flex flex-col justify-center">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} 
            animate={{ opacity: 1, scale: 1 }} 
            transition={{ duration: 0.4 }}
          >
            <Card className="glass-card shadow-2xl border-border/50 backdrop-blur-xl p-8 text-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(20,184,166,0.3)]">
                <CheckCircle2 className="w-10 h-10 animate-bounce" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold tracking-tight text-white">Inquiry Dispatched!</h2>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Thank you, <span className="text-white font-semibold">{firstName}</span>. Your message has been routed to the FlowCapital support framework.
                </p>
                <p className="text-xs text-slate-500">
                  A confirmation summary copy has been dispatched to <span className="text-slate-300 font-semibold">{email}</span>.
                </p>
              </div>
              <Button 
                onClick={() => {
                  setSubmitted(false);
                  setFirstName("");
                  setLastName("");
                  setEmail("");
                  setRole("SME");
                  setMessage("");
                }} 
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold h-11 rounded-xl cursor-pointer"
              >
                Send Another Message
              </Button>
            </Card>
          </motion.div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative flex flex-col">
      <Navbar />
      <main className="flex-1 pt-28 pb-16 container mx-auto px-4 max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-bold mb-6 text-gradient text-center">Get in Touch</h1>
        <p className="text-center text-muted-foreground mb-8">
          Have questions about onboarding as an Enterprise, acting as a Liquidity Provider, or obtaining financing? We're here to help.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6 shadow-sm p-8 rounded-3xl glass-card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">First Name <span className="text-teal-400">*</span></label>
              <Input 
                value={firstName} 
                onChange={e => setFirstName(e.target.value)} 
                placeholder="John" 
                required 
                className="bg-background/50 h-11 focus:border-teal-500" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Last Name</label>
              <Input 
                value={lastName} 
                onChange={e => setLastName(e.target.value)} 
                placeholder="Doe" 
                className="bg-background/50 h-11 focus:border-teal-500" 
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Corporate Email <span className="text-teal-400">*</span></label>
            <Input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              placeholder="john@enterprise.com" 
              required 
              className="bg-background/50 h-11 focus:border-teal-500" 
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Identity</label>
            <select 
              value={role} 
              onChange={e => setRole(e.target.value)}
              className="flex h-11 w-full items-center justify-between rounded-md border border-input bg-background/50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="SME">SME/MSME Seeking Capital</option>
              <option value="ENTERPRISE">Enterprise Verifier</option>
              <option value="INVESTOR">Institutional Investor</option>
              <option value="OTHER">Other Query</option>
            </select>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Message <span className="text-teal-400">*</span></label>
            <textarea 
              value={message} 
              onChange={e => setMessage(e.target.value)}
              required
              className="flex min-h-[120px] w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 focus:border-teal-500"
              placeholder="How can we assist your business?"
            />
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white rounded-xl h-12 font-bold cursor-pointer transition-all flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (
              <>
                <Send className="h-4 w-4" />
                Send Message
              </>
            )}
          </Button>

          <p className="text-xs text-muted-foreground text-center pt-4">
            Alternatively, email us directly at support@flowcapital.finance
          </p>
        </form>
      </main>
      <Footer />
    </div>
  );
}
