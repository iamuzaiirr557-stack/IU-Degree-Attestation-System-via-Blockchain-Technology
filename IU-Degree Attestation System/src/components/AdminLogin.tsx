/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ShieldCheck, Mail, Lock, Eye, EyeOff, UserSquare2, RefreshCw, KeyRound, CornerDownRight } from "lucide-react";

interface AdminLoginProps {
  setView: (view: string) => void;
  setAdminUser: (user: any) => void;
}

export default function AdminLogin({ setView, setAdminUser }: AdminLoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();

    // 1. Domain verification check (Phase 4)
    if (!trimmedEmail) {
      setError("Please key in your official administration email.");
      return;
    }

    if (!trimmedEmail.endsWith("@iqra.edu.pk")) {
      setError("Registration blocked: Only authorized @iqra.edu.pk domain emails are allowed access.");
      return;
    }

    if (!password) {
      setError("Please input your password.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail, password })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Login credentials authentication failed.");
      }

      const data = await res.json();

      sessionStorage.setItem("adminLoggedIn", "true");
      sessionStorage.setItem("adminEmail", data.email);
      sessionStorage.setItem("adminRole", data.role);
      sessionStorage.setItem("adminToken", data.token);

      setAdminUser(data);
      setView("admin-dashboard");
    } catch (err: any) {
      setError(err.message || "Something went wrong during administrative sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-180px)] flex items-center justify-center px-4 py-12">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-[460px] overflow-hidden shadow-md">
        {/* Header */}
        <div className="bg-navy p-6 text-white relative">
          <div className="inline-flex items-center space-x-1.5 bg-gold/10 border border-gold/20 text-gold text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-3">
            <KeyRound className="w-3 h-3 text-gold" />
            <span>Restricted Access Desk</span>
          </div>
          <h2 className="text-lg font-bold tracking-tight">Administrative Authentication</h2>
          <p className="text-[10px] text-slate-300 mt-1 leading-relaxed">
            Authorized personnel login only. System acts are audibly logged and saved for compliance monitoring registers.
          </p>
        </div>

        {/* Body content */}
        <div className="p-6 lg:p-8 space-y-6">
          {/* Preset Demo Credentials Box */}
          <div className="bg-navy-light/60 border border-navy/15 rounded-xl p-4 text-xs">
            <div className="flex items-center space-x-1.5 font-bold text-navy text-[11px] uppercase tracking-wider mb-2">
              <CornerDownRight className="w-4 h-4 text-navy" />
              <span>Registered Registrar Master Logins</span>
            </div>
            <div className="space-y-1.5 font-medium text-slate-600 leading-normal">
              <div className="flex justify-between font-mono text-[10px]">
                <span>Officer (VO) email:</span>
                <span className="font-semibold text-slate-900 select-all">admin@iqra.edu.pk</span>
              </div>
              <div className="flex justify-between font-mono text-[10px] pt-1 border-t border-slate-205/40">
                <span>Pass key:</span>
                <span className="font-semibold text-slate-900 select-all">Admin@1234</span>
              </div>
              <div className="flex justify-between font-mono text-[10px] pt-1 border-t border-slate-205/40">
                <span>Liaison (ULO) email:</span>
                <span className="font-semibold text-slate-900 select-all">ulo@iqra.edu.pk</span>
              </div>
              <div className="flex justify-between font-mono text-[10px] pt-1 border-t border-slate-205/40">
                <span>Pass key:</span>
                <span className="font-semibold text-slate-900 select-all">ULO@1234</span>
              </div>
            </div>
          </div>

          {/* Active Error Panel */}
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-700 text-xs rounded-lg font-medium leading-relaxed flex items-start space-x-2">
              <span className="shrink-0 mt-0.5 font-bold text-rose-500">!</span>
              <span>{error}</span>
            </div>
          )}

          {/* Login Form (Phase 4 Specs) */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-705 mb-1.5">Official Email <span className="text-red-500">*</span></label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-slate-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  placeholder="name@iqra.edu.pk"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 hover:border-slate-350 focus:bg-white focus:outline-none focus:border-navy text-xs rounded-md pl-9.5 pr-3 py-2.5 transition font-medium"
                />
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">Account must host your @iqra.edu.pk email marker.</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-705 mb-1.5">Admin Passcode <span className="text-red-500">*</span></label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter passcode credentials..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 hover:border-slate-350 focus:bg-white focus:outline-none focus:border-navy text-xs rounded-md pl-9.5 pr-10 py-2.5 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-navy cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-navy text-gold hover:bg-navy-dark hover:text-white transition font-bold rounded-lg py-2.5 text-xs shadow-md tracking-wider uppercase cursor-pointer disabled:opacity-75 flex items-center justify-center space-x-1.5"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin text-gold" /> : <ShieldCheck className="w-4 h-4" />}
              <span>{loading ? "Verifying Keys..." : "Access Administrative Deck"}</span>
            </button>
          </form>

          <div className="flex border-t border-slate-100 pt-5 justify-between text-[11px] text-slate-450 uppercase font-medium tracking-wide">
            <span>Official HEC Registry</span>
            <button onClick={() => setView("apply")} className="text-navy hover:underline font-semibold cursor-pointer">
              Go to Student Portal →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
