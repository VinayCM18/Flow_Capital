"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import {
  Loader2,
  Users,
  Briefcase,
  Building2,
  Eye,
  EyeOff,
  Check,
  X,
  AlertCircle,
  CheckCircle2,
  MailCheck,
} from "lucide-react";

const ROLE_OPTIONS = [
  { id: "SME", label: "Business", icon: Briefcase },
  { id: "ENTERPRISE", label: "Enterprise", icon: Building2 },
  { id: "INVESTOR", label: "Investor", icon: Users },
] as const;

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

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

  const getPasswordCriteria = (pass: string) => ({
    minLength: pass.length >= 8,
    hasUpper: /[A-Z]/.test(pass),
    hasLower: /[a-z]/.test(pass),
    hasNumber: /[0-9]/.test(pass),
    hasSpecial: /[^A-Za-z0-9]/.test(pass),
  });

  const criteria = getPasswordCriteria(password);
  const passedCount = Object.values(criteria).filter(Boolean).length;
  const isPasswordStrong = criteria.minLength && passedCount >= 4;

  const getStrengthMeta = () => {
    if (password.length === 0) return { label: "", color: "bg-muted", textColor: "text-muted-foreground", percent: 0 };
    if (passedCount <= 2) return { label: "Weak", color: "bg-red-500", textColor: "text-red-600 dark:text-red-400", percent: 25 };
    if (passedCount === 3) return { label: "Fair", color: "bg-amber-500", textColor: "text-amber-600 dark:text-amber-400", percent: 50 };
    if (passedCount === 4) return { label: "Good", color: "bg-blue-600", textColor: "text-blue-600 dark:text-blue-400", percent: 75 };
    return { label: "Strong", color: "bg-emerald-600", textColor: "text-emerald-600 dark:text-emerald-400", percent: 100 };
  };

  const strength = getStrengthMeta();

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const generateStrongPassword = () => {
    const uppers = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowers = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const symbols = "!@#$%^&*()-_=+";
    const all = uppers + lowers + numbers + symbols;

    let pass = "";
    pass += uppers.charAt(Math.floor(Math.random() * uppers.length));
    pass += lowers.charAt(Math.floor(Math.random() * lowers.length));
    pass += numbers.charAt(Math.floor(Math.random() * numbers.length));
    pass += symbols.charAt(Math.floor(Math.random() * symbols.length));

    for (let i = 0; i < 12; i++) {
      pass += all.charAt(Math.floor(Math.random() * all.length));
    }
    pass = pass.split("").sort(() => 0.5 - Math.random()).join("");
    setPassword(pass);
    setShowPassword(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);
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
        if (data.debugOtp) {
          setNotice("Local development mode: verification code auto-filled.");
        }
      } else {
        setError(data.error || "Unable to send verification code. Please try again.");
      }
    } catch {
      setError("Network error while requesting verification code.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setLoading(true);
    setError(null);
    setNotice(null);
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
        setNotice(data.debugOtp ? "New code generated and auto-filled for local testing." : "A new verification code has been sent to your email.");
      } else {
        setError(data.error || "Failed to resend verification code.");
      }
    } catch {
      setError("Network error while resending verification code.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndRegister = async () => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const fullName = `${firstName} ${lastName}`.trim() || "FlowCapital Partner";
      const companyName =
        role === "SME" ? "SME Enterprise" : role === "ENTERPRISE" ? "Supply Chain Corporation" : "Investor Portfolio";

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
        if (data.user.role === "INVESTOR") {
          router.push("/dashboard/investor");
        } else if (data.user.role === "ENTERPRISE") {
          router.push("/dashboard/enterprise");
        } else if (data.user.role === "ADMIN") {
          router.push("/admin");
        } else {
          router.push("/dashboard/sme");
        }
      } else {
        setError(data.error || "Verification failed. Please check the code and try again.");
      }
    } catch {
      setError("Unable to reach the authentication server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (otpSent) {
    return (
      <Card className="bg-card border border-border shadow-sm">
        <CardHeader className="space-y-2 pb-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-muted text-foreground">
            <MailCheck className="h-5 w-5" />
          </div>
          <CardTitle className="text-xl font-semibold tracking-tight">Verify your email</CardTitle>
          <CardDescription className="text-sm text-muted-foreground leading-relaxed">
            Enter the 6-digit verification code sent to <span className="font-medium text-foreground">{email}</span>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          {notice && (
            <div className="flex items-start gap-2.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-sm text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground" htmlFor="otp">
              Verification code
            </label>
            <Input
              id="otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="000000"
              className="h-12 bg-background text-center text-2xl font-mono tracking-[0.4em] tabular-nums"
              required
            />
          </div>

          <Button
            onClick={handleVerifyAndRegister}
            disabled={otp.length !== 6 || loading}
            className="w-full h-10 font-medium"
          >
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {loading ? "Verifying..." : "Verify & create account"}
          </Button>
        </CardContent>
        <CardFooter className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
          <button
            type="button"
            onClick={() => {
              setOtpSent(false);
              setError(null);
              setNotice(null);
            }}
            className="hover:text-foreground transition-colors cursor-pointer"
          >
            ← Back to details
          </button>
          {timer > 0 ? (
            <span className="tabular-nums">Resend available in {timer}s</span>
          ) : (
            <button
              type="button"
              onClick={handleResendOtp}
              className="font-medium text-foreground hover:underline underline-offset-4 cursor-pointer"
            >
              Resend code
            </button>
          )}
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="bg-card border border-border shadow-sm">
      <CardHeader className="space-y-1.5 pb-5">
        <CardTitle className="text-xl font-semibold tracking-tight">Create an account</CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Select your role and enter your details to get started.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {error && (
          <div className="flex items-start gap-2.5 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1 border border-border/60">
          {ROLE_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isActive = role === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setRole(option.id)}
                className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? "bg-background text-foreground shadow-sm border border-border/60"
                    : "text-muted-foreground hover:text-foreground border border-transparent"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {option.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground" htmlFor="firstName">
                First name
              </label>
              <Input
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Aarav"
                className="h-10 bg-background"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground" htmlFor="lastName">
                Last name
              </label>
              <Input
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Mehta"
                className="h-10 bg-background"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground" htmlFor="email">
              Work email
            </label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              required
              autoComplete="email"
              className="h-10 bg-background"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-foreground" htmlFor="password">
                Password
              </label>
              <button
                type="button"
                onClick={generateStrongPassword}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                Generate password
              </button>
            </div>

            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
                placeholder="Create a strong password"
                className="h-10 pr-10 bg-background"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1 cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {password.length > 0 && (
              <div className="space-y-2 pt-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Strength</span>
                  <span className={`font-medium ${strength.textColor}`}>{strength.label}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full ${strength.color} transition-all duration-300`}
                    style={{ width: `${strength.percent}%` }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-1 pt-0.5 text-[11px]">
                  {[
                    { ok: criteria.minLength, text: "8+ characters" },
                    { ok: criteria.hasUpper, text: "Uppercase letter" },
                    { ok: criteria.hasLower, text: "Lowercase letter" },
                    { ok: criteria.hasNumber, text: "Number" },
                    { ok: criteria.hasSpecial, text: "Special character" },
                  ].map((item) => (
                    <div
                      key={item.text}
                      className={`flex items-center gap-1.5 ${
                        item.ok ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"
                      }`}
                    >
                      {item.ok ? <Check className="h-3 w-3 shrink-0" /> : <X className="h-3 w-3 shrink-0 opacity-60" />}
                      <span>{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Button
            className="w-full h-10 font-medium mt-2"
            type="submit"
            disabled={loading || !isPasswordStrong}
          >
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {loading
              ? "Sending verification code..."
              : `Continue as ${role === "INVESTOR" ? "Investor" : role === "ENTERPRISE" ? "Enterprise" : "Business"}`}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="border-t border-border pt-5 justify-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/auth/login" className="ml-1 font-medium text-foreground hover:underline underline-offset-4">
          Sign in
        </Link>
      </CardFooter>
    </Card>
  );
}

export default function Register() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[360px]">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
