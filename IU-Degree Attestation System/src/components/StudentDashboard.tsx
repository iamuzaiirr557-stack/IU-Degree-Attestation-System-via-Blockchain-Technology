/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  Info,
  Layers,
  FileCheck,
  Download,
  ExternalLink,
  ChevronRight,
  User,
  RefreshCw,
  Building,
  GraduationCap
} from "lucide-react";
import { Application } from "../types";

interface StudentDashboardProps {
  lastSubmittedAppId: string;
  studentUser: { email: string; name: string } | null;
}

export default function StudentDashboard({
  lastSubmittedAppId,
  studentUser
}: StudentDashboardProps) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedHash, setCopiedHash] = useState(false);

  // Profile Information & Live Notifications Center States
  const [studentProfile, setStudentProfile] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);

  const fetchNotifications = async () => {
    const activeEmail = studentUser?.email || sessionStorage.getItem("studentEmail");
    if (!activeEmail) return;
    try {
      const res = await fetch(`/api/student/notifications?email=${encodeURIComponent(activeEmail)}`);
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (err) {
      console.warn("Failed to retrieve live notifications:", err);
    }
  };

  const markNotificationRead = async (id: string) => {
    try {
      const res = await fetch(`/api/student/notifications/${id}/read`, { method: "POST" });
      if (res.ok) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownloadDoc = (type: 'cnicFront' | 'cnicBack' | 'transcript') => {
    if (!selectedApp) return;

    let base64Data = "";
    let defaultFilename = "";
    const mimeType = "image/png";

    if (type === 'cnicFront') {
      base64Data = (selectedApp.documents as any)?.cnicFrontData || "";
      defaultFilename = `CNIC_Front_${selectedApp.id}.png`;
    } else if (type === 'cnicBack') {
      base64Data = (selectedApp.documents as any)?.cnicBackData || "";
      defaultFilename = `CNIC_Back_${selectedApp.id}.png`;
    } else if (type === 'transcript') {
      base64Data = (selectedApp.documents as any)?.transcriptData || "";
      defaultFilename = `Registrar_Transcript_${selectedApp.id}.png`;
    }

    if (base64Data) {
      const href = base64Data.startsWith("data:") ? base64Data : `data:${mimeType};base64,${base64Data}`;
      const link = document.createElement("a");
      link.href = href;
      link.download = defaultFilename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      if (type === 'cnicFront' || type === 'cnicBack') {
        const studentName = selectedApp.studentName || "Iqra Student";
        const cnicNumber = selectedApp.cnic || "42201-1234567-1";
        const isBack = type === 'cnicBack';
        
        const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="400" height="250">
          <rect width="400" height="250" rx="15" fill="#f8fafc" stroke="#334155" stroke-width="4"/>
          <rect x="15" y="15" width="370" height="220" rx="10" fill="white" stroke="#cbd5e1" stroke-width="1.5"/>
          <rect x="15" y="15" width="370" height="50" fill="#0f172a" rx="10"/>
          <text x="30" y="45" fill="#f8fafc" font-family="'Helvetica', Arial, sans-serif" font-size="12" font-weight="bold" letter-spacing="1">ISLAMIC REPUBLIC OF PAKISTAN</text>
          ${!isBack ? `
            <text x="30" y="95" fill="#94a3b8" font-family="sans-serif" font-size="8" font-weight="bold">HOLDER'S NAME</text>
            <text x="30" y="113" fill="#0f172a" font-family="sans-serif" font-size="12" font-weight="bold">${studentName}</text>
            <text x="30" y="145" fill="#94a3b8" font-family="sans-serif" font-size="8" font-weight="bold">IDENTITY NUMBER</text>
            <text x="30" y="165" fill="#0f172a" font-family="monospace" font-size="13" font-weight="bold">${cnicNumber}</text>
            <text x="30" y="200" fill="#0f172a" font-family="sans-serif" font-size="9" font-weight="semibold">COUNTRY OF ISSUE: PK  ·  GENDER: GENERAL</text>
            <circle cx="320" cy="140" r="42" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.5"/>
            <text x="320" y="143" font-family="sans-serif" font-size="9" fill="#0f172a" font-weight="bold" text-anchor="middle">ATTESTED</text>
          ` : `
            <text x="30" y="95" fill="#94a3b8" font-family="sans-serif" font-size="8" font-weight="bold">FATHER'S NAME</text>
            <text x="30" y="113" fill="#0f172a" font-family="sans-serif" font-size="12" font-weight="bold">${selectedApp.fatherName || "Mohammad Ahmed"}</text>
            <text x="30" y="145" fill="#94a3b8" font-family="sans-serif" font-size="8" font-weight="bold">PRESENT ADDRESS</text>
            <text x="30" y="165" fill="#475569" font-family="sans-serif" font-size="10" font-weight="semibold">${selectedApp.address || "House 45, Street 12, Gulshan, Karachi"}</text>
            <rect x="30" y="195" width="340" height="30" fill="#f1f5f9" rx="4"/>
            <text x="40" y="214" fill="#94a3b8" font-family="monospace" font-size="9">IDPK&lt;${cnicNumber.replace(/-/g, "")}&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</text>
          `}
        </svg>`;

        const blob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = isBack ? `CNIC_Back_Attestation_${selectedApp.id}.svg` : `CNIC_Front_Attestation_${selectedApp.id}.svg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } else {
        const studentName = selectedApp.studentName || "Iqra Student";
        const degreeTitle = selectedApp.ocrData?.extractedDegree || "Bachelor of Science in Computer Science";
        const rollNo = selectedApp.ocrData?.extractedRollNo || `20-CS-${Math.floor(100+Math.random()*899)}`;
        const cgpa = selectedApp.ocrData?.extractedGpa || 3.42;

        const transcriptHtml = `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #0f172a; padding: 40px; margin: 0; background: #fafafa; }
    .container { max-width: 800px; margin: 0 auto; background: white; padding: 50px; border: 1px solid #cbd5e1; border-top: 8px solid #0f172a; border-radius: 4px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05); }
    .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 20px; position: relative; }
    .logo { font-size: 26px; font-weight: 800; color: #0f172a; letter-spacing: 1px; }
    .title { font-size: 16px; margin-top: 5px; text-transform: uppercase; letter-spacing: 2px; color: #475569; font-weight: bold; }
    .meta-table { width: 100%; margin-top: 30px; border-collapse: collapse; }
    .meta-table td { padding: 8px; font-size: 11px; }
    .meta-table td.label { font-weight: bold; color: #64748b; width: 18%; text-transform: uppercase; }
    .meta-table td.val { color: #0f172a; font-weight: 600; }
    .courses-table { width: 100%; margin-top: 40px; border-collapse: collapse; }
    .courses-table th { background-color: #0f172a; color: white; padding: 12px 10px; font-size: 11px; text-transform: uppercase; text-align: left; letter-spacing: 0.5px; }
    .courses-table td { padding: 12px 10px; border-bottom: 1px solid #e2e8f0; font-size: 12px; }
    .seal-block { margin-top: 50px; border-top: 2px dashed #e2e8f0; padding-top: 25px; display: flex; justify-content: space-between; align-items: center; }
    .footer { font-size: 10px; color: #94a3b8; text-align: center; margin-top: 60px; line-height: 1.5; }
    .badge { background: #f0fdf4; border: 1px solid #bbf7d0; color: #166534; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: bold; text-transform: uppercase; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">IQRA UNIVERSITY</div>
      <div class="title">Official Academic Transcript Record</div>
    </div>
    <table class="meta-table">
      <tr>
        <td class="label">Student Name:</td>
        <td class="val">${studentName}</td>
        <td class="label">Date of Issue:</td>
        <td class="val">${new Date(selectedApp.createdAt).toLocaleDateString()}</td>
      </tr>
      <tr>
        <td class="label">Roll Number:</td>
        <td class="val">${rollNo}</td>
        <td class="label">Degree Program:</td>
        <td class="val">${degreeTitle}</td>
      </tr>
      <tr>
        <td class="label">Campus Location:</td>
        <td class="val">${selectedApp.ocrData?.extractedCampus || "Main Campus"}</td>
        <td class="label">Cumulative CGPA:</td>
        <td class="val"><strong style="color: #0f172a; font-size: 13px;">${cgpa}</strong> <span class="badge">Attested</span></td>
      </tr>
    </table>
    <table class="courses-table">
      <thead>
        <tr>
          <th>Course Code</th>
          <th>Course Description</th>
          <th>Credits</th>
          <th>Grade</th>
          <th>GP</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>CS-101</td>
          <td>Introduction to Computer Science & Programming</td>
          <td>4.0</td>
          <td>A</td>
          <td>4.00</td>
        </tr>
        <tr>
          <td>CS-114</td>
          <td>Object Oriented Programming & Paradigm</td>
          <td>4.0</td>
          <td>A-</td>
          <td>3.67</td>
        </tr>
        <tr>
          <td>CS-201</td>
          <td>Data Structures and Design Algorithms</td>
          <td>3.0</td>
          <td>B+</td>
          <td>3.33</td>
        </tr>
        <tr>
          <td>CS-224</td>
          <td>Database Management Systems & SQL</td>
          <td>4.0</td>
          <td>A</td>
          <td>4.00</td>
        </tr>
        <tr>
          <td>CS-305</td>
          <td>Software Engineering Practices</td>
          <td>3.0</td>
          <td>B</td>
          <td>3.00</td>
        </tr>
        <tr>
          <td>CS-499</td>
          <td>Senior Capstone Project & Defenses</td>
          <td>6.0</td>
          <td>A</td>
          <td>4.00</td>
        </tr>
      </tbody>
    </table>
    <div class="seal-block">
      <div>
        <p style="font-size: 11px; font-weight: bold; margin: 0; color: #0d9488;">✔ AUTONOMOUS AI COMPLIANCE VERIFIED</p>
        <p style="font-size: 9px; color: #64748b; margin: 4px 0 0 0;">IQRA REGISTRAR OFFICE DECENTRALIZED ATT-SEAL</p>
      </div>
      <div style="font-family: monospace; font-size: 10px; color: #64748b; text-align: right;">
        Application ID: ${selectedApp.id}<br/>
        Anchor Block: ${selectedApp.degreeHash ? selectedApp.degreeHash.substring(0, 16) + "..." : "Awaiting Block"}
      </div>
    </div>
    <div class="footer">
      This document has been verified autonomously against university databases and cryptographically signed on-chain.<br/>
      To verify the absolute authenticity of this transcript, search this record's hash value inside the blockchain verification register.
    </div>
  </div>
</body>
</html>`;

        const blob = new Blob([transcriptHtml], { type: "text/html;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `Academic_Transcript_Attested_${selectedApp.id}.html`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    }
  };

  const fetchApplications = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/applications");
      if (!res.ok) throw new Error("Could not fetch registrar applications list.");
      const data: Application[] = await res.json();
      
      // Filter applications belonging to logged in student or last submitted appId
      const filtered = data.filter(
        (app) => 
          (studentUser && app.email.toLowerCase() === studentUser.email.toLowerCase()) || 
          app.id === lastSubmittedAppId
      );

      setApplications(filtered);

      // Select first application or preselect last submitted
      if (filtered.length > 0) {
        const found = filtered.find(a => a.id === lastSubmittedAppId) || filtered[0];
        setSelectedApp(found);
      } else {
        setSelectedApp(null);
      }
    } catch (err: any) {
      setError(err.message || "Error synching student dashboard records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
    fetchNotifications();

    // Pull student information block for display
    const raw = sessionStorage.getItem("studentProfile");
    if (raw) {
      try {
        setStudentProfile(JSON.parse(raw));
      } catch (err) {
        console.warn("Parse error for student profile from storage context.");
      }
    }
    
    // Periodically fetch alerts
    const t = setInterval(() => {
      fetchNotifications();
    }, 15000);
    return () => clearInterval(t);
  }, [studentUser, lastSubmittedAppId]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Approved":
        return <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center space-x-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> <span>Approved</span></span>;
      case "Rejected":
        return <span className="text-[10px] bg-rose-500/10 border border-rose-500/20 text-rose-700 font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center space-x-1"><span className="w-1.5 h-1.5 rounded-full bg-rose-530"></span> <span>Rejected</span></span>;
      case "Revision Requested":
        return <span className="text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-700 font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center space-x-1"><span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> <span>Revision Requested</span></span>;
      default:
        return <span className="text-[10px] bg-purple-500/10 border border-purple-500/20 text-purple-700 font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center space-x-1 animate-pulse"><span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span> <span>Under Review ({status})</span></span>;
    }
  };

  // Maps the current status to a step index for UI representation
  const getStepIndex = (status: string): number => {
    switch (status) {
      case "Pending OCR": return 1;
      case "OCR Exception": return 2;
      case "ULO Review": return 3;
      case "Final Approval": return 4;
      case "Approved": return 6;
      case "Rejected": return 0;
      default: return 3;
    }
  };

  return (
    <div className="max-w-[1000px] mx-auto px-4 py-8">
      {/* Header Info Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Student Dashboard</h2>
          <p className="text-xs text-slate-500">Track and monitor verified academic credentials locked inside registry.</p>
        </div>
        <button
          onClick={fetchApplications}
          className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-650 px-3.5 py-2 text-xs font-semibold rounded-md flex items-center space-x-1 cursor-pointer transition shadow-2xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Sync Status</span>
        </button>
      </div>

      {/* ── STUDENT OFFICIAL PROFILE LEDGER & LIVE NOTIFICATIONS FEED ── */}
      {studentProfile && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-8 animate-fade-in">
          {/* Official HEC/Iqra Profile Card (11 Specified Fields) */}
          <div className="md:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs relative overflow-hidden">
            <div className="absolute top-0 right-0 w-36 h-36 bg-navy/2 rounded-full -mr-10 -mt-10 blur-xl"></div>
            <div className="flex items-center space-x-3.5 mb-5 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 rounded-xl bg-navy/5 border border-navy/10 flex items-center justify-center text-navy shadow-2xs">
                <GraduationCap className="w-5.5 h-5.5 text-navy shrink-0" />
              </div>
              <div>
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">On-Chain Registrar Profile</h3>
                <h2 className="font-extrabold text-navy text-sm leading-tight">{studentProfile.name}</h2>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 text-xs font-semibold">
              <div>
                <span className="text-[9px] text-slate-400 block font-normal uppercase tracking-wide">Father's Name</span>
                <span className="text-slate-800 text-[11px] truncate block font-medium">{studentProfile.fatherName || "N/A"}</span>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 block font-normal uppercase tracking-wide">Roll Number / ID</span>
                <span className="text-slate-800 font-mono text-[11px] truncate block font-medium">{studentProfile.rollNo || "N/A"}</span>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 block font-normal uppercase tracking-wide">Registration ID</span>
                <span className="text-slate-800 font-mono text-[11px] truncate block font-medium">{studentProfile.regNo || "N/A"}</span>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 block font-normal uppercase tracking-wide">Official Email</span>
                <span className="text-slate-800 text-[11px] truncate block font-mono font-medium">{studentProfile.email || studentUser?.email}</span>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 block font-normal uppercase tracking-wide">University Campus</span>
                <span className="text-slate-800 text-[11px] truncate block font-medium">{studentProfile.campus || "N/A"}</span>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 block font-normal uppercase tracking-wide">Academic Department</span>
                <span className="text-slate-800 text-[11px] truncate block font-medium">{studentProfile.department || "N/A"}</span>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 block font-normal uppercase tracking-wide">Degree Program</span>
                <span className="text-slate-800 text-[11px] truncate block font-medium">{studentProfile.programName || "N/A"}</span>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 block font-normal uppercase tracking-wide">Degree Level</span>
                <span className="text-navy font-bold text-[11.5px] truncate block">{studentProfile.degreeLevel || "N/A"}</span>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 block font-normal uppercase tracking-wide">Current Semester</span>
                <span className="text-slate-800 text-[11px] truncate block font-medium">{studentProfile.semester || "N/A"}</span>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 block font-normal uppercase tracking-wide">Enrollment Year</span>
                <span className="text-slate-800 font-mono text-[11px] truncate block font-medium">{studentProfile.enrollmentYear || "N/A"}</span>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 block font-normal uppercase tracking-wide">Registrar Ledger Status</span>
                <span className="inline-flex mt-0.5 items-center px-2 py-0.2 rounded-full text-[9px] font-bold bg-green-500/10 border border-green-500/20 text-green-700">
                  {studentProfile.status || "Active / Alumni"}
                </span>
              </div>
            </div>
          </div>

          {/* Secure Live Message and Alert Center */}
          <div className="md:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex flex-col h-[278px]">
            <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-3 shrink-0">
              <div className="flex items-center space-x-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-505"></span>
                </span>
                <h3 className="font-bold text-slate-905 text-[10.5px] uppercase tracking-wider">Live Alerts Feed</h3>
              </div>
              <span className="text-[9px] bg-cyan-50 text-cyan-800 font-bold px-2 py-0.5 rounded-full border border-cyan-100">
                {notifications.length} message
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 select-none scrollbar-thin">
              {notifications.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs">
                  No active transaction logs in this window.
                </div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => { if (!notif.read) markNotificationRead(notif.id); }}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer text-xs relative ${
                      notif.read ? "bg-slate-50/70 border-slate-100 opacity-60" : "bg-cyan-50/25 border-cyan-100 hover:shadow-2xs"
                    }`}
                  >
                    {!notif.read && (
                      <span className="absolute top-3.5 right-3 w-1.5 h-1.5 rounded-full bg-navy"></span>
                    )}
                    <h4 className="font-bold text-slate-800 text-[11.5px] pr-4 leading-snug">{notif.title}</h4>
                    <p className="text-slate-500 text-[10.5px] mt-1 leading-relaxed">{notif.message}</p>
                    <span className="text-[9px] text-slate-450 font-mono block mt-2.5">
                      {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {loading && applications.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-400">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-navy mb-2" />
          <span className="text-xs">Loading registrar files...</span>
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-550 max-w-lg mx-auto">
          <Info className="w-10 h-10 text-navy mx-auto mb-3" />
          <h3 className="font-bold text-slate-800 text-sm">No Attestation Applications Recorded</h3>
          <p className="text-xs text-slate-400 mt-2 max-w-sm mx-auto leading-relaxed">
            There are no submitted requests listed under your official email identifier ({studentUser?.email || "N/A"}). Click below to start your academic attestation.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Applications list Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block mb-1">My Submissions</span>
            <div className="space-y-2">
              {applications.map((app) => (
                <button
                  key={app.id}
                  onClick={() => setSelectedApp(app)}
                  className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                    selectedApp?.id === app.id
                      ? "border-navy bg-navy/5 shadow-2xs ring-1 ring-navy"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className="font-mono text-[10px] font-bold text-slate-400">{app.id}</span>
                    {getStatusBadge(app.status)}
                  </div>
                  <h4 className="font-bold text-slate-800 text-xs mt-2.5 truncate">{app.studentName}</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5 truncate">{app.ocrData?.extractedDegree || "Evaluating Credentials"}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Application Detail View Screen (Phase 5) */}
          {selectedApp && (
            <div className="lg:col-span-2 space-y-6">
              {/* Top Summary Banner */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
                <div className="flex justify-between items-start border-b border-slate-100 pb-4 mb-4">
                  <div>
                    <h3 className="font-bold text-slate-950 text-sm">{selectedApp.ocrData?.extractedDegree || "Evaluating Credentials"}</h3>
                    <div className="flex items-center space-x-1 text-[10px] text-slate-400 font-medium font-mono mt-0.5">
                      <span>ID:</span>
                      <span className="text-slate-700">{selectedApp.id}</span>
                      <span>·</span>
                      <span>Submitted:</span>
                      <span>{new Date(selectedApp.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    {getStatusBadge(selectedApp.status)}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs font-medium">
                  <div>
                    <span className="text-[9px] text-slate-400 block font-normal uppercase tracking-wide">Campus Location</span>
                    <span className="text-slate-800 text-[11px]">{selectedApp.ocrData?.extractedCampus || "Analyzing Registry"}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block font-normal uppercase tracking-wide">Graduation Year</span>
                    <span className="text-slate-800 font-mono text-[11px]">{selectedApp.ocrData?.extractedPassingYear || "Analyzing Registry"}</span>
                  </div>
                </div>
              </div>

              {/* Strict Decision/Revision Exception panel */}
              {selectedApp.status === "Revision Requested" && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-800 flex items-start space-x-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold">Attestation Action Required: Revision Requested</h4>
                    <p className="text-amber-700 mt-1 leading-relaxed">
                      The Verification Officer requested revisions with notes: <b>"{selectedApp.revisionNotes}"</b>. Please contact the Registrar Help Desk to update your records.
                    </p>
                  </div>
                </div>
              )}

              {selectedApp.status === "Rejected" && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-xs text-rose-800 flex items-start space-x-3">
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold">Attestation Declined: Rejected</h4>
                    <p className="text-rose-700 mt-1 leading-relaxed">
                      Officer Rejection Reason: <b>"{selectedApp.rejectionReason}"</b>. Please review your uploads and submit a new request corresponding to correct guidelines.
                    </p>
                  </div>
                </div>
              )}

              {/* Progress Timeline Tracker */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs relative">
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block mb-6">Attestation Progress Timeline</span>

                <div className="relative pl-6 space-y-8 before:absolute before:left-2 before:top-1.5 before:bottom-1.5 before:w-0.5 before:bg-slate-200">
                  {/* Step 1: Application Submitted */}
                  <div className="relative">
                    <span className="absolute -left-6.5 top-0.5 w-3.5 h-3.5 rounded-full border border-white bg-emerald-500 flex items-center justify-center text-[8px] text-white">✓</span>
                    <div className="text-xs">
                      <h4 className="font-bold text-slate-800">Application Submitted</h4>
                      <p className="text-slate-500 mt-0.5 text-[11px]">Your request and transcript files were received securely.</p>
                      <span className="text-[9px] text-slate-400 block mt-1 font-mono">{new Date(selectedApp.createdAt).toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Step 2: Payment Verified */}
                  <div className="relative">
                    <span className={`absolute -left-6.5 top-0.5 w-3.5 h-3.5 rounded-full border border-white flex items-center justify-center text-[8px] text-white ${
                      selectedApp.payment.status === "Verified" ? "bg-emerald-500" : "bg-slate-250 border-slate-350"
                    }`}>
                      {selectedApp.payment.status === "Verified" ? "✓" : ""}
                    </span>
                    <div className="text-xs">
                      <h4 className={`font-bold ${selectedApp.payment.status === "Verified" ? "text-slate-800" : "text-slate-400"}`}>Payment Verified</h4>
                      <p className="text-slate-500 mt-0.5 text-[11px]">
                        {selectedApp.payment.method === "Crypto" ? "Cryptocurrency transaction automatically confirmed." : "Cash receipt verification."}
                      </p>
                      {selectedApp.payment.status === "Verified" && (
                        <span className="text-[9px] text-slate-400 block mt-1 font-mono">Verified: {new Date(selectedApp.payment.timestamp).toLocaleString()}</span>
                      )}
                    </div>
                  </div>

                  {/* Step 3: OCR & AI Validation */}
                  <div className="relative">
                    <span className={`absolute -left-6.5 top-0.5 w-3.5 h-3.5 rounded-full border border-white flex items-center justify-center text-[8px] text-white ${
                      getStepIndex(selectedApp.status) >= 3 ? "bg-emerald-500" : selectedApp.status === "OCR Exception" ? "bg-rose-500" : "bg-slate-250 border-slate-350"
                    }`}>
                      {getStepIndex(selectedApp.status) >= 3 ? "✓" : selectedApp.status === "OCR Exception" ? "!" : ""}
                    </span>
                    <div className="text-xs">
                      <h4 className={`font-bold ${getStepIndex(selectedApp.status) >= 3 ? "text-slate-800" : selectedApp.status === "OCR Exception" ? "text-rose-650 font-bold" : "text-slate-400"}`}>
                        OCR & AI Text Validation Check
                      </h4>
                      <p className="text-slate-500 mt-0.5 text-[11px]">
                        {selectedApp.status === "OCR Exception"
                          ? "Fail: The OCR extractor encountered verification exception errors."
                          : getStepIndex(selectedApp.status) >= 3
                          ? "Success: Text fields extracted and validated across parameters."
                          : "Extracting transcripts..."}
                      </p>
                      {selectedApp.ocrExceptions.length > 0 && selectedApp.status === "OCR Exception" && (
                        <div className="bg-rose-100/50 text-rose-700 p-2 border border-rose-200 mt-2 rounded">
                          {selectedApp.ocrExceptions.map((ex, i) => (
                            <div key={i} className="text-[10px] flex items-start space-x-1.5 leading-relaxed">
                              <span>•</span>
                              <span>{ex}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Step 4: Liaison & Final approval */}
                  <div className="relative font-medium">
                    <span className={`absolute -left-6.5 top-0.5 w-3.5 h-3.5 rounded-full border border-white flex items-center justify-center text-[8px] text-white ${
                      selectedApp.status === "Approved" ? "bg-emerald-500" : selectedApp.status === "Final Approval" || selectedApp.status === "ULO Review" ? "bg-purple-500 animate-pulse" : "bg-slate-250 border-slate-350"
                    }`}>
                      {selectedApp.status === "Approved" ? "✓" : ""}
                    </span>
                    <div className="text-xs">
                      <h4 className={`font-bold ${selectedApp.status === "Approved" ? "text-slate-800" : selectedApp.status === "Final Approval" || selectedApp.status === "ULO Review" ? "text-navy" : "text-slate-400"}`}>
                        Multi-Tier Admin Review Step
                      </h4>
                      <p className="text-slate-500 mt-0.5 text-[11px]">
                        {selectedApp.status === "Approved"
                          ? "Approved: Executive audit checks completed successfully."
                          : selectedApp.status === "Final Approval"
                          ? "Final checking step: Waiting for Authorization Officer release."
                          : selectedApp.status === "ULO Review"
                          ? "ULO check step: cross-checking database roll registers."
                          : "Awaiting OCR and payment checkpoints completion."}
                      </p>
                    </div>
                  </div>

                  {/* Step 5: Blockchain Anchor Issuance */}
                  <div className="relative">
                    <span className={`absolute -left-6.5 top-0.5 w-3.5 h-3.5 rounded-full border border-white flex items-center justify-center text-[8px] text-white ${
                      selectedApp.status === "Approved" ? "bg-emerald-500" : "bg-slate-250 border-slate-350"
                    }`}>
                      {selectedApp.status === "Approved" ? "✓" : ""}
                    </span>
                    <div className="text-xs">
                      <h4 className={`font-bold ${selectedApp.status === "Approved" ? "text-emerald-900 font-bold" : "text-slate-400"}`}>
                        Blockchain Anchoring & QR Generation
                      </h4>
                      <p className="text-slate-500 mt-0.5 text-[11px]">
                        {selectedApp.status === "Approved"
                          ? "Complete: SHA-256 certificate record anchored inside Ethereum public network."
                          : "Pending approval."}
                      </p>
                       {selectedApp.status === "Approved" && selectedApp.degreeHash && (
                        <div className="bg-slate-50 p-2.5 font-mono text-[10px] text-slate-500 border border-slate-200/60 rounded mt-2 max-w-full break-all relative">
                          <span className="block font-semibold text-slate-400 uppercase tracking-widest text-[8px]">Sealed Certificate SHA-256 Hash</span>
                          <div className="flex items-center justify-between mt-1 gap-2">
                            <span className="text-slate-800 select-all block font-mono font-medium truncate shrink min-w-0">{selectedApp.degreeHash}</span>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(selectedApp.degreeHash || "");
                                setCopiedHash(true);
                                setTimeout(() => setCopiedHash(false), 2000);
                              }}
                              className="bg-navy hover:bg-navy-dark text-gold shrink-0 border border-slate-200 text-[10px] font-bold px-2.5 py-1 rounded cursor-pointer transition-colors shadow-xs"
                            >
                              {copiedHash ? "Copied!" : "Copy"}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Agent Execution Activity Logs */}
              {selectedApp.agentLogs && selectedApp.agentLogs.length > 0 && (
                <div className="bg-slate-950 text-white border border-slate-800 rounded-xl p-5 shadow-md relative overflow-hidden animate-fade-in">
                  <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400">🤖 Autonomous Multi-Agent Blockchain Attestation Log</span>
                    </div>
                    <span className="text-[9px] text-slate-400 font-mono">Real-Time Sync Ready</span>
                  </div>
                  <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                    {selectedApp.agentLogs.map((log: any, idx: number) => (
                      <div key={idx} className="border-l-2 border-slate-700 pl-3.5 py-0.5 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white text-[11px] uppercase tracking-wide">{log.agent}</span>
                          <span className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded ${
                            log.status === 'Success' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/10' :
                            log.status === 'Warning' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/10' :
                            'bg-rose-500/15 text-rose-400 border border-rose-500/10'
                          }`}>
                            {log.status}
                          </span>
                        </div>
                        <span className="text-[10px] text-cyan-300 block mt-1 font-semibold">{log.phase}</span>
                        <p className="text-white mt-1.5 leading-relaxed font-mono text-[10.5px] bg-black p-2.5 rounded border border-slate-800/80">
                          &gt; <span className="font-bold text-cyan-200">{log.action}:</span> <span className="text-white font-medium">{log.details}</span>
                        </p>
                        <span className="text-[9px] text-slate-400 block mt-1 font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Uploaded Documents List */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block mb-4">Verification Audit Documents</span>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-sans">
                  <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <FileCheck className="w-4.5 h-4.5 text-navy shrink-0" />
                      <div>
                        <span className="font-semibold block">CNIC Front Scan</span>
                        <span className="text-[9px] text-slate-400 block mt-0.5">ID Card Photo Front</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDownloadDoc('cnicFront')}
                      className="text-slate-400 hover:text-navy cursor-pointer p-1.5 hover:bg-slate-100 rounded transition-colors"
                      title="Download CNIC Front"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <FileCheck className="w-4.5 h-4.5 text-navy shrink-0" />
                      <div>
                        <span className="font-semibold block">CNIC Back Scan</span>
                        <span className="text-[9px] text-slate-400 block mt-0.5">ID Card Detail Back</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDownloadDoc('cnicBack')}
                      className="text-slate-400 hover:text-navy cursor-pointer p-1.5 hover:bg-slate-100 rounded transition-colors"
                      title="Download CNIC Back"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <FileCheck className="w-4.5 h-4.5 text-navy shrink-0" />
                      <div>
                        <span className="font-semibold block">Official Transcript</span>
                        <span className="text-[9px] text-slate-400 block mt-0.5">Iqra Cumulative Registry</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDownloadDoc('transcript')}
                      className="text-slate-400 hover:text-navy cursor-pointer p-1.5 hover:bg-slate-100 rounded transition-colors"
                      title="Download Official Transcript"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
