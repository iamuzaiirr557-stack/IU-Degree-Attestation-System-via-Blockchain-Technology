/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Globe, GraduationCap, ShieldAlert, LogOut, User, FolderCheck, Sparkles, LayoutDashboard } from "lucide-react";

interface HeaderProps {
  currentView: string;
  setView: (view: string) => void;
  adminUser: { email: string; role: string; token: string } | null;
  setAdminUser: (user: any) => void;
  studentUser: { email: string; name: string } | null;
  setStudentUser: (user: any) => void;
}

export default function Header({
  currentView,
  setView,
  adminUser,
  setAdminUser,
  studentUser,
  setStudentUser,
}: HeaderProps) {
  const handleLogout = () => {
    sessionStorage.removeItem("adminLoggedIn");
    sessionStorage.removeItem("adminEmail");
    sessionStorage.removeItem("adminRole");
    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("studentEmail");
    sessionStorage.removeItem("studentName");
    setAdminUser(null);
    setStudentUser(null);
    setView("home");
  };

  return (
    <header className="w-full no-print">
      {/* Yellow/gold announcement ribbon */}
      <div className="bg-[#cca557] px-4 py-2 text-center text-[11px] font-bold text-[#0b1a30] tracking-wide flex justify-center items-center space-x-1.5 shadow-sm">
        <span className="flex items-center space-x-1">
          <Sparkles className="w-3.5 h-3.5 text-[#0b1a30] animate-pulse shrink-0" />
          <span>Applications for IU CORE Cohort 4 Call are LIVE!</span>
        </span>
        <a href="https://iqra.edu.pk" target="_blank" rel="noreferrer" className="underline font-extrabold hover:text-white transition ml-1">
          Apply Now
        </a>
      </div>

      {/* Top Utility bar */}
      <div className="bg-[#0b1a30] border-b border-white/5 px-6 py-2 text-white text-[11px] flex justify-between items-center font-medium">
        <div className="flex space-x-4 items-center">
          <button onClick={() => setView("home")} className="hover:text-iqra-gold transition flex items-center space-x-1 text-slate-300 font-semibold">
            <span>Portal</span>
            <span className="text-[7.5px] opacity-75">▼</span>
          </button>
          <span className="text-slate-700">|</span>
          <a href="https://iqra.edu.pk" target="_blank" rel="noreferrer" className="text-slate-300 hover:text-iqra-gold transition">
            Information Hub
          </a>
          <span className="text-slate-700">|</span>
          <span className="text-slate-300 flex items-center space-x-1">
            <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
            <span>Office of Registrar</span>
          </span>
          <span className="text-slate-700">|</span>
          <span className="text-slate-300">Help Center</span>
          <span className="text-slate-700">|</span>
          <span className="text-slate-300 font-medium">Contact Us</span>
        </div>
        <div className="flex space-x-4 items-center">
          <div className="flex items-center space-x-1.5 bg-blue-900/35 border border-blue-500/30 px-3 py-0.5 rounded-sm text-slate-300 font-mono text-[10px]">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
            <span className="font-extrabold text-white tracking-widest uppercase">Ethereum Sepolia live</span>
          </div>
        </div>
      </div>

      {/* Main Bar */}
      <nav className="bg-white border-b border-slate-200 px-6 py-3 flex flex-col md:flex-row justify-between items-center gap-4 shadow-2xs">
        {/* Left branding and screenshot sublinks */}
        <div className="flex items-center space-x-6">
          <button
            onClick={() => setView("home")}
            className="flex items-center space-x-3 text-left focus:outline-none cursor-pointer group shrink-0"
          >
            <div className="w-10 h-10 bg-[#1b3b6f] border border-amber-500/40 text-white font-bold flex flex-col items-center justify-center rounded-lg shadow-2xs group-hover:scale-95 transition duration-200">
              <span className="text-[12px] leading-none font-black tracking-wider text-white">IU</span>
            </div>
            <div>
              <h1 className="text-[#1b3b6f] font-black text-sm leading-none uppercase tracking-tight">
                Iqra University
              </h1>
              <p className="text-[9.5px] text-slate-400 font-bold font-mono tracking-wide mt-1">
                Degree Attestation Portal
              </p>
            </div>
          </button>

          {/* Screenshot menu navigation (Branding elements matching photo) */}
          <div className="hidden lg:flex space-x-4 pl-6 border-l border-slate-200 text-slate-450 text-[11px] font-bold">
            <span className="hover:text-[#1b3b6f] transition cursor-default">Explore IU</span>
            <span className="hover:text-[#1b3b6f] transition cursor-default">Academics</span>
            <span className="hover:text-[#1b3b6f] transition cursor-default">Admissions</span>
            <span className="hover:text-[#1b3b6f] transition cursor-default">Student Services</span>
            <span className="hover:text-[#1b3b6f] transition cursor-default">Campuses</span>
          </div>
        </div>

        {/* Links router and user action buttons */}
        <div className="flex items-center space-x-3">
          <div className="flex space-x-1">
            <button
              onClick={() => setView("home")}
              className={`px-3 py-1.5 text-xs font-bold rounded transition ${
                currentView === "home" ? "bg-[#1b3b6f] text-white" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              Verify Certificate
            </button>
            {!adminUser && (
              <button
                onClick={() => setView("apply")}
                className={`px-3 py-1.5 text-xs font-bold rounded transition ${
                  currentView === "apply" ? "bg-[#1b3b6f] text-white" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                Apply Attestation
              </button>
            )}
            {studentUser && (
              <button
                onClick={() => setView("student-dashboard")}
                className={`px-3 py-1.5 text-xs font-bold rounded transition ${
                  currentView === "student-dashboard" ? "bg-[#1b3b6f] text-white" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                My Dashboard
              </button>
            )}
            {adminUser && (
              <button
                onClick={() => setView("admin-dashboard")}
                className={`px-3 py-1.5 text-xs font-bold rounded transition ${
                  currentView === "admin-dashboard" ? "bg-[#1b3b6f] text-white" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                Liaison Admin
              </button>
            )}
          </div>

          {/* Account Detail block */}
          {adminUser ? (
            <div className="flex items-center space-x-3 pl-3 border-l border-slate-200">
              <div className="text-right">
                <span className="block text-xs font-bold text-slate-800">{adminUser.email.split("@")[0]}</span>
                <span className="block text-[8px] tracking-wider uppercase bg-amber-500/15 text-amber-700 px-1.5 py-0.2 rounded font-bold border border-amber-500/20">
                  {adminUser.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-1 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : studentUser ? (
            <div className="flex items-center space-x-3 pl-3 border-l border-slate-200">
              <div className="text-right">
                <span className="block text-xs font-bold text-slate-805">{studentUser.name}</span>
                <span className="block text-[9px] text-[#1b3b6f] font-mono font-bold">Student</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-1 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2 animate-fade-in pl-2 border-l border-slate-200">
              <button
                onClick={() => setView("student-auth")}
                className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-bold text-[#1b3b6f] bg-slate-50 hover:bg-[#1b3b6f] hover:text-white rounded border border-[#1b3b6f]/15 transition cursor-pointer"
              >
                <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                <span>Student Portal</span>
              </button>
              <button
                onClick={() => setView("admin-login")}
                className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-bold text-slate-650 hover:bg-slate-50 border border-slate-200 rounded transition cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Admin Panel</span>
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
