"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import { Loader2, Users, Briefcase, Building2, Lock, Eye, EyeOff, Sparkles, Check, X, ShieldAlert } from "lucide-react";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  const rawRole = (searchParams.get("role") || "SME").toUpperCase();
  const initialRole = ["SME", "ENTERPRISE", "INVESTOR"].includes(rawRole) ? rawRole : "SME";
  const [role, setRole] = useState(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  // OTP Verification States
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [timer, setTimer] = useState(0);

  // Password Strength Evaluator
  const getPasswordCriteria = (pass: string) => {
    return {
      minLength: pass.length >= 8,
      hasUpper: /[A-Z]/.test(pass),
      hasLower: /[a-z]/.test(pass),
      hasNumber: /[0-9]/.test(pass),
      hasSpecial: /[^A-Za-z0-9]/.test(pass),
    };
  };

  const criteria = getPasswordCriteria(password);
  const passedCount = Object.values(criteria).filter(Boolean).length;
  const isPasswordStrong = criteria.minLength && passedCount >= 4;

  const getStrengthLabel = () => {
    if (password.length === 0) return { label: "", color: "bg-slate-700", textColor: "text-slate-500", percent: 0 };
    if (passedCount <= 2) return { label: "Weak Password", color: "bg-red-500", textColor: "text-red-400", percent: 25 };
    if (passedCount === 3) return { label: "Fair Password", color: "bg-amber-500", textColor: "text-amber-400", percent: 50 };
    if (passedCount === 4) return { label: "Good Password", color: "bg-blue-500", textColor: "text-blue-400", percent: 75 };
    return { label: "Strong Password (Ready)", color: "bg-emerald-500", textColor: "text-emerald-400", percent: 100 };
  };

  const strength = getStrengthLabel();

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const getTheme = () => {
    switch (role) {
      case "ENTERPRISE":
        return {
          primary: "bg-indigo-600 hover:bg-indigo-700",
          text: "text-indigo-500 hover:text-indigo-400",
          bgGradient: "from-indigo-500/10 to-purple-500/10",
        };
      case "INVESTOR":
        return {
          primary: "bg-blue-600 hover:bg-blue-700",
          text: "text-blue-500 hover:text-blue-400",
          bgGradient: "from-blue-500/10 to-cyan-500/10",
        };
      case "SME":
      default:
        return {
          primary: "bg-teal-600 hover:bg-teal-700",
          text: "text-teal-500 hover:text-teal-400",
          bgGradient: "from-teal-500/10 to-emerald-500/10",
        };
    }
  };

  const theme = getTheme();

  const getRoleButtonClass = (buttonRole: string) => {
    const isActive = role === buttonRole;
    if (isActive) {
      return `${theme.primary} text-white shadow-lg shadow-black/20`;
    }
    return `text-slate-400 hover:text-slate-200 hover:bg-slate-800/50`;
  };

  const generateStrongPassword = () => {
    const uppers = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowers = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const symbols = "!@#$%^&*()_+-=";
    const all = uppers + lowers + numbers + symbols;

    let pass = "";
    pass += uppers.charAt(Math.floor(Math.random() * uppers.length));
    pass += lowers.charAt(Math.floor(Math.random() * lowers.length));
    pass += numbers.charAt(Math.floor(Math.random() * numbers.length));
    pass += symbols.charAt(Math.floor(Math.random() * symbols.length));

    for (let i = 0; i < 12; i++) {
      pass += all.charAt(Math.floor(Math.random() * all.length));
    }
    pass = pass.split('').sort(() => 0.5 - Math.random()).join('');
    setPassword(pass);
    setShowPassword(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({ email })
      });
      const data = await res.json();
      
      if (res.ok) {
         setOtpSent(true);
         setTimer(60);
         setOtp(data.debugOtp || "");
      } else {
         alert(data.error || "Failed to trigger email verification");
      }
    } catch(err) {
       alert("Server configuration error");
     } finally {
       setLoading(false);
     }
  };

  const handleResendOtp = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (res.ok) {
        setTimer(60);
        setOtp(data.debugOtp || "");
        alert("A new verification code has been dispatched!");
      } else {
        alert(data.error || "Failed to resend code");
      }
    } catch (err) {
      alert("Network communication error");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndRegister = async () => {
    setLoading(true);
    try {
      const fullName = `${firstName} ${lastName}`.trim() || "FlowCapital Partner";
      const companyName = role === "SME" ? "SME Enterprise" : role === "ENTERPRISE" ? "Supply Chain Corporation" : "Investor Portfolio";

      const res = await fetch("/api/auth/signup", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({ 
           email, 
           password, 
           role,
           name: fullName,
           companyName,
           otp
         })
      });
      const data = await res.json();
      
      if (res.ok && data.token) {
         localStorage.setItem("flowcapital_token", data.token);
         localStorage.setItem("flowcapital_user", JSON.stringify({ role: data.user.role, id: data.user.id }));
         if (data.user.role === 'INVESTOR') {
            router.push("/dashboard/investor");
         } else if (data.user.role === 'ENTERPRISE') {
            router.push("/dashboard/enterprise");
         } else if (data.user.role === 'ADMIN') {
            router.push("/admin");
         } else {
            router.push("/dashboard/sme");
         }
      } else {
         alert(data.error || "Registration validation failed");
      }
    } catch(err) {
       alert("Server authentication link down");
    } finally {
      setLoading(false);
    }
  };

  // OTP Verification Card Interception View
  if (otpSent) {
    return (
      <>
        <div className={`fixed inset-0 z-[-1] transition-colors duration-700 bg-gradient-to-br ${theme.bgGradient} pointer-events-none`} />
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }} className="w-full max-w-md mx-auto">
          <Card className="glass-card shadow-2xl border-border/50 backdrop-blur-xl transition-colors duration-500">
            <CardHeader className="space-y-1 pb-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto mb-4 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                <Lock className="w-6 h-6 animate-pulse" />
              </div>
              <CardTitle className="text-2xl font-bold tracking-tight">Verify Your Email</CardTitle>
              <CardDescription className="text-slate-400 text-sm">
                We have dispatched a 6-digit authorization code to <span className="text-white font-semibold">{email}</span>. Please enter it below.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block text-center" htmlFor="otp">One-Time Password (OTP)</label>
                <Input 
                  id="otp" 
                  type="text" 
                  maxLength={6}
                  value={otp} 
                  onChange={e => setOtp(e.target.value.replace(/\D/g, ''))} 
                  placeholder="------"
                  className="bg-slate-950/80 border-slate-800 text-white h-14 text-center text-3xl font-mono tracking-[10px] focus:tracking-[10px] focus:border-indigo-500" 
                  required
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4 text-center border-t border-border/40 pt-6">
              <Button 
                onClick={handleVerifyAndRegister} 
                disabled={otp.length !== 6 || loading}
                className={`w-full h-11 ${theme.primary} text-white font-bold transition-all shadow-lg hover:shadow-[0_0_15px_rgba(99,102,241,0.2)] cursor-pointer`}
              >
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Verify & Complete Signup"}
              </Button>

              <div className="flex justify-between items-center w-full text-xs text-slate-400 mt-2 font-mono">
                <button 
                  type="button" 
                  onClick={() => setOtpSent(false)} 
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  ← Edit details
                </button>
                {timer > 0 ? (
                  <span>Resend code in {timer}s</span>
                ) : (
                  <button 
                    type="button" 
                    onClick={handleResendOtp} 
                    className={`${theme.text} hover:underline font-bold cursor-pointer`}
                  >
                    Resend OTP
                  </button>
                )}
              </div>
            </CardFooter>
          </Card>
        </motion.div>
      </>
    );
  }

  return (
    <>
      <div className={`fixed inset-0 z-[-1] transition-colors duration-700 bg-gradient-to-br ${theme.bgGradient} pointer-events-none`} />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Card className="glass-card shadow-2xl border-border/50 backdrop-blur-xl transition-colors duration-500">
          <CardHeader className="space-y-1 pb-6 text-center">
            <CardTitle className="text-2xl font-bold tracking-tight">Create an account</CardTitle>
            <CardDescription>Join FlowCapital to access instant liquidity or invest.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex p-1 bg-slate-900/50 border border-slate-800 rounded-xl mb-6 gap-1 relative overflow-hidden">
              <button 
                type="button"
                onClick={() => setRole("SME")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 z-10 ${getRoleButtonClass('SME')}`}
              >
                <Briefcase className="h-4 w-4" />
                Business
              </button>
              <button 
                type="button"
                onClick={() => setRole("ENTERPRISE")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 z-10 ${getRoleButtonClass('ENTERPRISE')}`}
              >
                <Building2 className="h-4 w-4" />
                Enterprise
              </button>
              <button 
                type="button"
                onClick={() => setRole("INVESTOR")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 z-10 ${getRoleButtonClass('INVESTOR')}`}
              >
                <Users className="h-4 w-4" />
                Investor
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="firstName">First name</label>
                  <Input id="firstName" value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="John" className="bg-background/50 h-10" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="lastName">Last name</label>
                  <Input id="lastName" value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Doe" className="bg-background/50 h-10" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="email">Email</label>
                <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@company.com" required className="bg-background/50 h-10" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium flex items-center gap-1.5" htmlFor="password">
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                    Password
                  </label>
                  <button 
                    type="button" 
                    onClick={generateStrongPassword} 
                    className={`text-xs ${theme.text} font-medium hover:underline flex items-center gap-1 cursor-pointer transition-colors`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Suggest strong password
                  </button>
                </div>

                <div className="relative">
                  <Input 
                    id="password" 
                    type={showPassword ? "text" : "password"} 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                    required 
                    placeholder="Enter a strong password"
                    className="bg-background/50 h-10 pr-10 font-mono text-sm border-slate-700/60 focus:border-slate-500" 
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors p-1 cursor-pointer"
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Meter & Live Criteria */}
                {password.length > 0 && (
                  <div className="space-y-2 pt-1 animate-in fade-in duration-300">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Password Strength:</span>
                      <span className={`font-semibold ${strength.textColor}`}>{strength.label}</span>
                    </div>
                    <div className="w-full bg-slate-800/80 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${strength.color} transition-all duration-300`} 
                        style={{ width: `${strength.percent}%` }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px]">
                      <div className={`flex items-center gap-1.5 ${criteria.minLength ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                        {criteria.minLength ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5 text-slate-600" />}
                        8+ characters
                      </div>
                      <div className={`flex items-center gap-1.5 ${criteria.hasUpper ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                        {criteria.hasUpper ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5 text-slate-600" />}
                        1 Uppercase letter
                      </div>
                      <div className={`flex items-center gap-1.5 ${criteria.hasLower ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                        {criteria.hasLower ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5 text-slate-600" />}
                        1 Lowercase letter
                      </div>
                      <div className={`flex items-center gap-1.5 ${criteria.hasNumber ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                        {criteria.hasNumber ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5 text-slate-600" />}
                        1 Number
                      </div>
                      <div className={`flex items-center gap-1.5 col-span-2 ${criteria.hasSpecial ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                        {criteria.hasSpecial ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5 text-slate-600" />}
                        1 Special symbol (!@#$%^&*)
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <Button 
                className={`w-full h-11 ${theme.primary} text-white mt-6 transition-all font-bold duration-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`} 
                type="submit" 
                disabled={loading || !isPasswordStrong}
              >
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : !isPasswordStrong && password.length > 0 ? (
                  <span className="flex items-center justify-center gap-1.5">
                    <ShieldAlert className="w-4 h-4" /> Strong Password Required
                  </span>
                ) : (
                  `Join as ${role === 'INVESTOR' ? 'Investor' : role === 'ENTERPRISE' ? 'Enterprise' : 'Business'}`
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col gap-4 text-center text-sm border-t border-border/40 pt-6">
            <p className="text-muted-foreground mt-2">
              Already have an account?{" "}
              <Link href="/auth/login" className={`${theme.text} font-medium hover:underline transition-all`}>Sign in</Link>
            </p>
          </CardFooter>
        </Card>
      </motion.div>
    </>
  );
}

export default function Register() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[400px]"><Loader2 className="h-8 w-8 animate-spin text-teal-500" /></div>}>
      <RegisterContent />
    </Suspense>
  );
}
