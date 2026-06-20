/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Fully compliant secure Student Authentication & registration engine
 */

import React, { useState } from "react";
import {
  ShieldAlert,
  User,
  Lock,
  Mail,
  ArrowLeft,
  GraduationCap,
  Sparkles,
  Award,
  CheckCircle2,
  Building,
  Info,
  KeyRound
} from "lucide-react";

interface StudentAuthProps {
  setView: (view: string) => void;
  setStudentUser: (user: any) => void;
}

export default function StudentAuth({ setView, setStudentUser }: StudentAuthProps) {
  // Modes: 'login' | 'register'
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form Fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [studentName, setStudentName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [regNo, setRegNo] = useState("");
  const [department, setDepartment] = useState("Department of Computing");
  const [campus, setCampus] = useState("Main Campus");
  const [programName, setProgramName] = useState("BS Computer Science");
  const [degreeLevel, setDegreeLevel] = useState("BS");
  const [semester, setSemester] = useState("8th");
  const [enrollmentYear, setEnrollmentYear] = useState("2020");
  const [studentStatus, setStudentStatus] = useState("Alumni");

  // Validate Iqra Domain constraint
  const validateIqraEmail = (emailStr: string): { isValid: boolean; error?: string } => {
    const cleanMail = emailStr.trim().toLowerCase();
    if (!cleanMail) {
      return { isValid: false, error: "Official Email is required" };
    }
    
    const domain = cleanMail.split("@")[1];
    const blockedDomains = ["gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "icloud.com", "live.com", "yandex.com"];
    
    if (blockedDomains.includes(domain)) {
      return {
        isValid: false,
        error: "Personal email accounts (Gmail, Yahoo, Outlook, etc.) are strictly blocked from student enrollment. Please use your official university issued ID."
      };
    }

    if (!cleanMail.endsWith("@iqra.edu.pk")) {
      return {
        isValid: false,
        error: "Invalid domain. Only official HEC university email addresses (e.g., studentname@iqra.edu.pk) are permitted to create high fidelity student accounts."
      };
    }

    return { isValid: true };
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const emailCheck = validateIqraEmail(email);
    if (!emailCheck.isValid) {
      setErrorMsg(emailCheck.error || "Invalid Email");
      return;
    }

    if (!password) {
      setErrorMsg("Password is required.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/student/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login Verification failed.");
      }

      setSuccessMsg("Secure student session authorized!");
      // Save session credentials
      sessionStorage.setItem("studentEmail", data.student.email);
      sessionStorage.setItem("studentName", data.student.name);
      sessionStorage.setItem("studentToken", data.token);
      
      // Store complete object
      sessionStorage.setItem("studentProfile", JSON.stringify(data.student));

      setStudentUser(data.student);
      
      setTimeout(() => {
        setView("student-dashboard");
      }, 800);

    } catch (err: any) {
      setErrorMsg(err.message || "Establishing portal session failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    // Deep Client Side Validations
    const emailCheck = validateIqraEmail(email);
    if (!emailCheck.isValid) {
      setErrorMsg(emailCheck.error || "Invalid Email");
      return;
    }

    if (!studentName.trim()) {
      setErrorMsg("Full Student Name is required.");
      return;
    }

    if (!rollNo.trim()) {
      setErrorMsg("Roll Number is required.");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("Security constraint: Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Password confirmation mismatched.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        email: email.trim().toLowerCase(),
        password,
        studentName: studentName.trim(),
        fatherName: fatherName.trim(),
        rollNo: rollNo.trim(),
        regNo: regNo.trim() || rollNo.trim(),
        department,
        campus,
        programName,
        degreeLevel,
        semester,
        enrollmentYear,
        studentStatus
      };

      const res = await fetch("/api/student/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Registration rejected.");
      }

      setSuccessMsg("Profile ledger registered! Logging in with session token...");
      
      // Dynamic Auto Login
      const logRes = await fetch("/api/student/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: payload.email, password })
      });
      const logData = await logRes.json();
      
      if (logRes.ok) {
        sessionStorage.setItem("studentEmail", logData.student.email);
        sessionStorage.setItem("studentName", logData.student.name);
        sessionStorage.setItem("studentToken", logData.token);
        sessionStorage.setItem("studentProfile", JSON.stringify(logData.student));
        setStudentUser(logData.student);
        
        setTimeout(() => {
          setView("student-dashboard");
        }, 1000);
      } else {
        setMode('login');
        setSuccessMsg("Account registered successfully! Type password to log in.");
      }

    } catch (err: any) {
      setErrorMsg(err.message || "Writing profile sequence aborted.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[750px] mx-auto px-4 py-12">
      {/* Return to Home link */}
      <button
        onClick={() => setView("home")}
        className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-navy cursor-pointer transition mb-6 space-x-1"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return to public ledger</span>
      </button>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-12">
        {/* Left Side Banner Info - Minimal styling */}
        <div className="md:col-span-4 bg-navy text-white p-6 justify-between flex flex-col space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/2 rounded-full -mr-6 -mt-6 blur-md"></div>
          <div>
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center mb-4 border border-white/5 shadow-2xs">
              <GraduationCap className="w-6 h-6 text-iqra-gold" />
            </div>
            <h3 className="font-bold text-base tracking-tight text-iqra-gold">Student Registrar Desk</h3>
            <p className="text-slate-350 text-[10.5px] mt-1.5 leading-relaxed">
              Verify legal identity, manage application drafts, and trace blockchain degree seals inside our consensus ledgers.
            </p>
          </div>

          <div className="border-t border-white/10 pt-4 z-10">
            <div className="flex items-center space-x-1.5 text-[9px] font-mono text-cyan-300">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              <span>Online Consensus Active</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1 font-mono">Consolidated Nodes: IQRA-01, IQRA-02</p>
          </div>
        </div>

        {/* Right Side Auth Forms */}
        <div className="md:col-span-8 p-6 sm:p-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                {mode === "login" ? "Student Dashboard Login" : "Student Registrar Registration"}
              </h2>
              <p className="text-xs text-slate-400">
                {mode === "login" ? "Unlock credential progress meters" : "Enroll your student profile data into the decentralized network"}
              </p>
            </div>
            <button
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className="text-navy text-[11px] font-bold hover:underline cursor-pointer transition shrink-0"
            >
              {mode === "login" ? "Sign up handle" : "Sign in instead"}
            </button>
          </div>

          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 mb-6 text-xs text-rose-800 flex items-start space-x-2.5">
              <ShieldAlert className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 mb-6 text-xs text-emerald-800 flex items-start space-x-2.5">
              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === "login" ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Official Student Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="studentname@iqra.edu.pk"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-xs font-medium focus:bg-white focus:border-navy focus:outline-none transition-colors"
                  />
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">Your school registered account address.</span>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Secure Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-xs font-medium focus:bg-white focus:border-navy focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-navy text-gold hover:bg-navy-dark hover:text-white font-bold py-2.5 rounded-xl cursor-pointer text-xs uppercase tracking-wider transition-all shadow-sm"
              >
                {loading ? "Authenticating security..." : "Secure Account Login"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block pb-1 border-b border-slate-100">
                A. Legal & Security Credentials
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-bold text-slate-500 block mb-1">Official University Email (@iqra.edu.pk)</label>
                  <input
                    type="email"
                    required
                    placeholder="uzair.sidd@iqra.edu.pk"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:bg-white focus:outline-none font-medium"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-500 block mb-1">Full Student Name (HEC Listed)</label>
                  <input
                    type="text"
                    required
                    placeholder="Muhammad Uzair"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:bg-white focus:outline-none font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-[9px] font-bold text-slate-500 block mb-1">Father's Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Mohammad Ahmed"
                    value={fatherName}
                    onChange={(e) => setFatherName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-500 block mb-1">Roll Number</label>
                  <input
                    type="text"
                    required
                    placeholder="20-CS-042"
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:bg-white focus:outline-none font-medium"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-500 block mb-1">Reg Number / Enrollment ID</label>
                  <input
                    type="text"
                    required
                    placeholder="IU-CS-2020-042"
                    value={regNo}
                    onChange={(e) => setRegNo(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:bg-white focus:outline-none font-medium"
                  />
                </div>
              </div>

              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block pt-2 pb-1 border-b border-slate-100">
                B. Core Academic Information
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-bold text-slate-500 block mb-1">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:bg-white focus:outline-none"
                  >
                    <option value="Department of Computing">Department of Computing</option>
                    <option value="Department of Business Administration">Department of Business Administration</option>
                    <option value="Department of Social Sciences">Department of Social Sciences</option>
                    <option value="Department of Media Studies">Department of Media Studies</option>
                    <option value="Department of Engineering">Department of Engineering</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-500 block mb-1">Campus</label>
                  <select
                    value={campus}
                    onChange={(e) => setCampus(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:bg-white focus:outline-none"
                  >
                    <option value="Main Campus">Main Campus</option>
                    <option value="Gulshan Campus">Gulshan Campus</option>
                    <option value="North Campus">North Campus</option>
                    <option value="Islamabad Campus">Islamabad Campus</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-[9px] font-bold text-slate-500 block mb-1">Degree Program Name</label>
                  <input
                    type="text"
                    required
                    placeholder="BS Computer Science"
                    value={programName}
                    onChange={(e) => setProgramName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-500 block mb-1">Degree Level</label>
                  <select
                    value={degreeLevel}
                    onChange={(e) => setDegreeLevel(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:bg-white focus:outline-none"
                  >
                    <option value="BS">BS</option>
                    <option value="MS">MS</option>
                    <option value="PhD">PhD</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-500 block mb-1">Current Semester / Term</label>
                  <input
                    type="text"
                    required
                    placeholder="8th"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-bold text-slate-500 block mb-1">Enrollment Year</label>
                  <input
                    type="text"
                    required
                    placeholder="2020"
                    value={enrollmentYear}
                    onChange={(e) => setEnrollmentYear(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-500 block mb-1">Academic Status</label>
                  <select
                    value={studentStatus}
                    onChange={(e) => setStudentStatus(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:bg-white focus:outline-none"
                  >
                    <option value="Alumni">Alumni / Alumni Status</option>
                    <option value="Active">Active Student</option>
                    <option value="Enrolled">Enrolled</option>
                  </select>
                </div>
              </div>

              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block pt-2 pb-1 border-b border-slate-100">
                C. Secure Credentials Configuration
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-bold text-slate-500 block mb-1">Password</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-500 block mb-1">Confirm Password</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-navy text-gold hover:bg-navy-dark hover:text-white font-bold py-2.5 rounded-xl cursor-pointer text-xs uppercase tracking-wider transition-all mt-4"
              >
                {loading ? "Constructing secure blockchain identity..." : "Register & Set up Account"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
