/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import Home from "./components/Home";
import StudentRegistration from "./components/StudentRegistration";
import StudentDashboard from "./components/StudentDashboard";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";
import StudentAuth from "./components/StudentAuth";
import { ShieldAlert } from "lucide-react";

export default function App() {
  const [view, setView] = useState<string>("home");
  const [adminUser, setAdminUser] = useState<{ email: string; role: string; token: string } | null>(null);
  const [studentUser, setStudentUser] = useState<{ email: string; name: string } | null>(null);
  const [lastSubmittedAppId, setLastSubmittedAppId] = useState<string>("");

  useEffect(() => {
    // Attempt to restore sessions
    const adminLoggedIn = sessionStorage.getItem("adminLoggedIn") === "true";
    const adminEmail = sessionStorage.getItem("adminEmail");
    const adminRole = sessionStorage.getItem("adminRole");
    const adminToken = sessionStorage.getItem("adminToken");

    if (adminLoggedIn && adminEmail && adminRole && adminToken) {
      setAdminUser({ email: adminEmail, role: adminRole, token: adminToken });
    }

    const savedStudentEmail = sessionStorage.getItem("studentEmail");
    const savedStudentName = sessionStorage.getItem("studentName");
    if (savedStudentEmail && savedStudentName) {
      setStudentUser({ email: savedStudentEmail, name: savedStudentName });
    }
  }, []);

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header Panel */}
      <Header
        currentView={view}
        setView={setView}
        adminUser={adminUser}
        setAdminUser={setAdminUser}
        studentUser={studentUser}
        setStudentUser={setStudentUser}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-full">
        {view === "home" && (
          <Home
            setView={setView}
            setStudentUser={setStudentUser}
            setLastSubmittedAppId={setLastSubmittedAppId}
          />
        )}
        {view === "student-auth" && (
          <StudentAuth setView={setView} setStudentUser={setStudentUser} />
        )}
        {view === "apply" && (
          studentUser ? (
            <StudentRegistration
              setView={setView}
              setStudentUser={setStudentUser}
              setLastSubmittedAppId={setLastSubmittedAppId}
            />
          ) : (
            <div className="max-w-[450px] mx-auto py-16 px-4 text-center">
              <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
                <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-4" />
                <h3 className="text-base font-bold text-slate-905 mb-2">Secure Student Authentication Required</h3>
                <p className="text-xs text-slate-500 mb-6 leading-relaxed">
                  Only officially authenticated university alumni and students are permitted to submit new degree attestation requests.
                </p>
                <div className="space-y-2">
                  <button
                    onClick={() => setView("student-auth")}
                    className="w-full bg-navy text-gold hover:bg-navy-dark hover:text-white py-2.5 px-6 font-bold rounded-xl text-xs uppercase tracking-wider transition cursor-pointer"
                  >
                    Go to Student Portal
                  </button>
                  <button
                    onClick={() => setView("home")}
                    className="w-full bg-slate-50 hover:bg-slate-100 text-slate-600 py-2.5 px-6 font-semibold rounded-xl text-xs transition cursor-pointer"
                  >
                    Return to Public Ledger
                  </button>
                </div>
              </div>
            </div>
          )
        )}
        {view === "student-dashboard" && (
          <StudentDashboard
            lastSubmittedAppId={lastSubmittedAppId}
            studentUser={studentUser}
          />
        )}
        {view === "admin-login" && (
          <AdminLogin setView={setView} setAdminUser={setAdminUser} />
        )}
        {view === "admin-dashboard" && <AdminDashboard />}
      </main>
    </div>
  );
}
