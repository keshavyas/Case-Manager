import { useState } from "react";
import { Scale, Lock, Mail, ArrowRight, Briefcase, User, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { USERS } from "../data/mockdata";
import { useApp } from "../context/appcontext";

export default function LoginPage() {
  const { login } = useApp();
  const [role, setRole]       = useState("lawyer");
  const [email, setEmail]     = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setTimeout(() => {
      const found = USERS.find(
        (u) => u.email === email && u.password === password && u.role === role
      );
      if (found) login(found);
      else setError("Invalid credentials");
      setLoading(false);
    }, 700);
  };

  const fillDemo = () => {
    if (role === "lawyer") { setEmail("lawyer@firm.com"); setPassword("lawyer123"); }
    else                   { setEmail("client@email.com"); setPassword("client123"); }
    setError("");
  };

  return (
    <div className="login-bg min-h-screen flex items-stretch">
      {/* ── Left decorative panel ── */}
      <div className="hidden lg:flex flex-col justify-between w-[42%] p-14 relative overflow-hidden">
        {/* Large watermark */}
        <div className="absolute -right-8 top-1/2 -translate-y-1/2 text-[22rem] leading-none font-display text-white opacity-[0.025] select-none pointer-events-none">
          §
        </div>

        {/* Top wordmark */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl border border-gold/30 bg-gold/10 flex items-center justify-center">
            <Scale className="w-5 h-5 text-gold-light" />
          </div>
          <div>
            <div className="text-white font-display text-xl font-semibold tracking-wide">LexCase</div>
            <div className="text-white/30 text-[10px] uppercase tracking-[0.2em] mt-0.5">Legal Management</div>
          </div>
        </div>

        {/* Middle tagline */}
        <div>
          <div className="w-8 h-px bg-gold mb-6 opacity-60" />
          <h1 className="text-4xl font-display font-semibold text-white leading-tight mb-4">
            Justice begins<br />with organisation.
          </h1>
          <p className="text-white/40 text-sm leading-relaxed max-w-xs">
            A unified platform for advocates and their clients — track cases, manage documents, and communicate with clarity.
          </p>
        </div>

        {/* Bottom meta */}
        <div className="text-white/20 text-xs font-mono">
          © 2024 LexCase. Attorney–Client Privileged.
        </div>
      </div>

      {/* ── Right login panel ── */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-14">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-3 mb-8">
            <Scale className="w-6 h-6 text-gold-light" />
            <span className="text-white font-display text-xl font-semibold">LexCase</span>
          </div>

          <p className="text-white/35 text-sm mb-8 font-body">Sign in to your portal</p>

          {/* Role toggle */}
          <div className="flex gap-2 mb-7 p-1 rounded-xl bg-white/[0.06] border border-white/[0.08]">
            {[
              { key: "lawyer", label: "Advocate", icon: Briefcase },
              { key: "client", label: "Client",   icon: User },
            ].map(({ key, label, icon }) => {
              const Icon = icon;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => { setRole(key); setEmail(""); setPassword(""); setError(""); }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                    ${role === key
                      ? "bg-gold text-white shadow-gold"
                      : "text-white/45 hover:text-white/75"}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              );
            })}
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5 field">
              <Label className="text-white/45 text-[11px] uppercase tracking-widest">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={role === "lawyer" ? "lawyer@firm.com" : "client@email.com"}
                  className="w-full bg-white/[0.07] border border-white/[0.12] rounded-lg pl-10 pr-4 py-2.5 text-white placeholder:text-white/20 text-sm focus:outline-none focus:border-gold/50 focus:bg-white/[0.10] transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5 field">
              <Label className="text-white/45 text-[11px] uppercase tracking-widest">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25 pointer-events-none" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white/[0.07] border border-white/[0.12] rounded-lg pl-10 pr-4 py-2.5 text-white placeholder:text-white/20 text-sm focus:outline-none focus:border-gold/50 focus:bg-white/[0.10] transition-all"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-300 text-xs bg-red-500/10 border border-red-400/20 rounded-lg px-3 py-2.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 mt-2 bg-gold hover:bg-gold-dark text-white font-semibold rounded-lg transition-all duration-200 shadow-gold"
            >
              {loading
                ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <><span>Sign In</span><ArrowRight className="w-4 h-4 ml-1" /></>}
            </Button>
          </form>

          {/* Demo fill */}
          <div className="mt-6 pt-5 border-t border-white/[0.08]">
            <p className="text-white/25 text-[11px] text-center mb-2.5 uppercase tracking-widest">Demo Access</p>
            <button
              type="button"
              onClick={fillDemo}
              className="w-full text-center text-gold/60 hover:text-gold text-xs py-2 rounded-lg hover:bg-white/[0.04] transition-colors"
            >
              Fill {role === "lawyer" ? "advocate" : "client"} credentials →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}