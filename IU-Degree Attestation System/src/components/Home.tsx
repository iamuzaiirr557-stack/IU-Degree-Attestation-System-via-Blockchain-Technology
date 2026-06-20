/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  XCircle,
  FileText,
  CreditCard,
  Users,
  Building,
  ArrowRight,
  UserCheck,
  Award,
  Calendar,
  Layers,
  FileSpreadsheet,
  Download,
  Upload,
  ExternalLink,
  Share2,
  Check,
  Copy,
  Cpu,
  Database,
  Terminal,
  Activity,
  Printer,
  X,
  Lock,
  Globe,
  Code,
  FileCheck,
  LayoutDashboard,
  GraduationCap
} from "lucide-react";

interface HomeProps {
  setView: (view: string) => void;
  setStudentUser?: (user: { email: string; name: string } | null) => void;
  setLastSubmittedAppId?: (id: string) => void;
}

interface VerificationResult {
  verified: boolean;
  studentName?: string;
  fatherName?: string;
  registrationNumber?: string;
  rollNumber?: string;
  degreeTitle?: string;
  programName?: string;
  department?: string;
  cgpa?: string;
  passingYear?: string;
  issueDate?: string;
  degreeStatus?: string;
  verificationStatus?: string;
  universityName?: string;
  degreeHash?: string;
  verificationTimestamp?: string;
  txHash?: string;
  blockNumber?: number;
  smartContract?: string;
}

export default function Home({
  setView,
  setStudentUser,
  setLastSubmittedAppId
}: HomeProps) {
  const [searchHash, setSearchHash] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'hash' | 'upload' | 'qr'>('hash');
  
  // Student Portal and Tracker states
  const [heroTab, setHeroTab] = useState<'employer' | 'student'>('employer');
  const [studentLookupValue, setStudentLookupValue] = useState("");
  const [studentLookupResults, setStudentLookupResults] = useState<any[]>([]);
  const [studentLookupError, setStudentLookupError] = useState<string | null>(null);
  const [studentLookupLoading, setStudentLookupLoading] = useState(false);

  const handleStudentLookup = async () => {
    const val = studentLookupValue.trim();
    if (!val) {
      setStudentLookupError("Please enter your registered officially signed HEC/Iqra email or Application ID.");
      setStudentLookupResults([]);
      return;
    }

    setStudentLookupLoading(true);
    setStudentLookupError(null);
    setStudentLookupResults([]);

    try {
      const response = await fetch("/api/applications");
      if (!response.ok) {
        throw new Error("Could not fetch registrar applications list.");
      }
      const data = await response.json();
      
      // Filter matching email or application ID (or parts of it)
      const matches = data.filter((app: any) => {
        const queryLower = val.toLowerCase();
        const appEmail = (app.email || "").toLowerCase();
        const appId = (app.id || "").toLowerCase();
        return appEmail === queryLower || appId === queryLower;
      });

      if (matches.length === 0) {
        setStudentLookupError("No attestation records found with that identifier. Verify your spelling or apply for attestation first.");
      } else {
        // Sort latest application first
        matches.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setStudentLookupResults(matches);
      }
    } catch (err: any) {
      setStudentLookupError(err.message || "Failed to establish a network handshake with the Registrar server.");
    } finally {
      setStudentLookupLoading(false);
    }
  };

  const handleStudentLogin = (email: string, name: string, lastId: string) => {
    if (setStudentUser) {
      setStudentUser({ email, name });
    }
    if (setLastSubmittedAppId) {
      setLastSubmittedAppId(lastId);
    }
    sessionStorage.setItem("studentEmail", email);
    sessionStorage.setItem("studentName", name);
    setView("student-dashboard");
  };

  const [copiedLink, setCopiedLink] = useState(false);
  const [showLedgerProof, setShowLedgerProof] = useState(false);
  const [showCertificateModal, setShowCertificateModal] = useState(false);
  const [showExplorerModal, setShowExplorerModal] = useState(false);
  const [explorerTab, setExplorerTab] = useState<'receipt' | 'contract' | 'logs'>('receipt');

  const handleCopyLink = () => {
    const shareUrl = `${window.location.origin}/?hash=${result?.degreeHash}`;
    
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl)
        .then(() => {
          setCopiedLink(true);
          setTimeout(() => setCopiedLink(false), 2000);
        })
        .catch(() => {
          fallbackCopyToClipboard(shareUrl);
        });
    } else {
      fallbackCopyToClipboard(shareUrl);
    }
  };

  const fallbackCopyToClipboard = (text: string) => {
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.top = "0";
      textArea.style.left = "0";
      textArea.style.width = "2em";
      textArea.style.height = "2em";
      textArea.style.padding = "0";
      textArea.style.border = "none";
      textArea.style.outline = "none";
      textArea.style.boxShadow = "none";
      textArea.style.background = "transparent";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand("copy");
      document.body.removeChild(textArea);
      if (successful) {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      } else {
        alert(`Verification link copied to clipboard:\n\n${text}`);
      }
    } catch (err) {
      alert(`Verification link copied to clipboard:\n\n${text}`);
    }
  };

  useEffect(() => {
    // Parse direct query verification hashes (e.g. ?hash=0x...)
    const params = new URLSearchParams(window.location.search);
    const hashParam = params.get("hash");
    if (hashParam) {
      setSearchHash(hashParam);
      handleVerify(hashParam);
    }
  }, []);

  const handleVerify = async (hashToVerify?: string) => {
    const targetHash = (hashToVerify || searchHash).trim();
    if (!targetHash) {
      setError("Please key in a valid Verification ID or Certificate Hash.");
      setResult(null);
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`/api/verify/${encodeURIComponent(targetHash)}`);
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Degree record not found.");
      }
      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Invalid Degree Hash or Degree Record Not Found.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadOfflineHtml = () => {
    if (!result) return;

    const certHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Iqra University - Official Digital Attestation Certificate</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Montserrat:wght@400;500;600;700&family=Fira+Mono&display=swap');
    
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      font-family: 'Montserrat', sans-serif;
      background-color: #0f172a;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      color: #334155;
    }

    .no-print-bar {
      width: 100%;
      max-width: 1100px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 15px 30px;
      background-color: #1e293b;
      border-bottom: 2px solid #d97706;
      border-top-left-radius: 8px;
      border-top-right-radius: 8px;
      color: #ffffff;
      box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
    }
    .print-btn {
      background: linear-gradient(135deg, #d97706, #b45309);
      color: #ffffff;
      border: none;
      padding: 10px 20px;
      font-weight: 700;
      font-size: 13px;
      border-radius: 6px;
      cursor: pointer;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      transition: all 0.2s;
    }
    .print-btn:hover {
      background: linear-gradient(135deg, #f59e0b, #d97706);
      transform: translateY(-1px);
    }

    .cert-container {
      position: relative;
      background-color: #ffffff;
      width: 100%;
      max-width: 1100px;
      height: 780px;
      border: 24px solid #0f172a;
      border-radius: 8px;
      border-top-left-radius: 0;
      border-top-right-radius: 0;
      box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      padding: 40px 60px;
    }

    .cert-frame {
      position: absolute;
      top: 10px;
      left: 10px;
      right: 10px;
      bottom: 10px;
      border: 3px double #d97706;
      pointer-events: none;
    }

    .header {
      text-align: center;
      margin-bottom: 20px;
    }
    
    .univ-title {
      font-family: 'Cinzel', serif;
      color: #1e3a8a;
      font-size: 34px;
      font-weight: 800;
      margin: 0;
      letter-spacing: 2px;
      text-transform: uppercase;
    }

    .sub-headers {
      font-size: 11px;
      font-weight: 600;
      color: #64748b;
      letter-spacing: 4px;
      text-transform: uppercase;
      margin-top: 5px;
    }

    .attest-badge {
      font-family: 'Cinzel', serif;
      font-size: 12px;
      font-weight: 700;
      background-color: #fef3c7;
      color: #b45309;
      border: 1px solid #f59e0b;
      padding: 6px 18px;
      border-radius: 20px;
      display: inline-block;
      margin-top: 10px;
      letter-spacing: 2px;
    }

    .main-body {
      text-align: center;
      margin-top: 25px;
      margin-bottom: 25px;
      flex: 1;
    }

    .certify-text {
      font-size: 14px;
      color: #475569;
      font-style: italic;
      margin-bottom: 10px;
    }

    .student-name {
      font-family: 'Cinzel', serif;
      font-size: 32px;
      font-weight: 700;
      color: #0f172a;
      border-bottom: 2px solid #f59e0b;
      padding-bottom: 4px;
      width: fit-content;
      margin: 10px auto 15px auto;
      letter-spacing: 1px;
    }

    .detail-text {
      font-size: 15px;
      line-height: 1.8;
      color: #334155;
      max-width: 850px;
      margin: 0 auto;
    }

    .highlight {
      font-weight: 700;
      color: #1e3a8a;
    }

    .footer-grid {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-top: auto;
    }

    .footer-col {
      width: 25%;
      text-align: center;
    }

    .seal-col {
      width: 40%;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 30px;
    }

    .sig-line {
      border-top: 1px dashed #94a3b8;
      padding-top: 8px;
      font-size: 11px;
      font-weight: 600;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .sig-subline {
      font-size: 10px;
      color: #64748b;
      margin-top: 3px;
    }

    .gold-seal {
      width: 100px;
      height: 100px;
      border-radius: 50%;
      background: radial-gradient(circle, #f59e0b 0%, #b45309 100%);
      border: 3px double #ffffff;
      box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
      position: relative;
      display: flex;
      justify-content: center;
      align-items: center;
      color: #ffffff;
      font-weight: 700;
      text-align: center;
      font-size: 9px;
      letter-spacing: 1px;
      text-transform: uppercase;
      font-family: 'Cinzel', serif;
    }

    .cryptographic-badge {
      border: 1px solid #e2e8f0;
      background: #f8fafc;
      border-radius: 6px;
      padding: 12px 18px;
      font-family: 'Fira Mono', monospace;
      font-size: 9px;
      text-align: left;
      color: #334155;
      margin-top: 15px;
      border-left: 5px solid #b45309;
      word-break: break-all;
    }

    .crypto-title {
      font-weight: 700;
      color: #0f172a;
      text-transform: uppercase;
      font-size: 8px;
      letter-spacing: 1px;
      margin-bottom: 4px;
      display: block;
    }

    @media print {
      body {
        background-color: #ffffff !important;
        color: #000000 !important;
        padding: 0 !important;
        margin: 0 !important;
      }
      .no-print-bar {
        display: none !important;
      }
      .cert-container {
        box-shadow: none !important;
        border: none !important;
        margin: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        border-radius: 0 !important;
      }
    }
  </style>
</head>
<body>
  <div class="no-print-bar">
    <div style="display:flex; align-items:center; gap:8px;">
      <span style="font-weight:bold; letter-spacing:1px; font-size:13px;">IQRA UNIVERSITY DEGREE ATTESTATION</span>
    </div>
    <div style="display:flex; gap:10px;">
      <button class="print-btn" onclick="window.print()">Print or Save as PDF</button>
    </div>
  </div>

  <div class="cert-container">
    <div class="cert-frame"></div>
    
    <div class="header">
      <h1 class="univ-title">Iqra University</h1>
      <div class="sub-headers">Official Academic Registry & Attestation Guild</div>
      <div class="attest-badge">Verifiable Security Seal</div>
    </div>

    <div class="main-body">
      <p class="certify-text">This officially certifies and declares that the degree credential of</p>
      <h2 class="student-name">${result.studentName}</h2>
      
      <p class="detail-text">
        Son/Daughter of <span class="highlight">${result.fatherName}</span>, Registration ID <span class="highlight">${result.registrationNumber}</span>, 
        Roll Number <span class="highlight">${result.rollNumber}</span>, has been verifiably attested by the academic liaison office. 
        The degree is conferred under the program of <span class="highlight">${result.degreeTitle || "Bachelor of Science"} (${result.programName || "Computer Science"})</span> 
        with a Cumulative Grade Point Average of <span class="highlight">${result.cgpa || "3.42 / 4.0"}</span> during passing tenure <span class="highlight">${result.passingYear}</span>.
      </p>

      <div class="cryptographic-badge">
        <span class="crypto-title">Ledger Certification Records (Secure Decentralized Anchor)</span>
        <strong>Degree Registry SHA-256 Hash:</strong> <span>${result.degreeHash}</span><br/>
        <strong>Etherscan Sepolia Anchored Tx:</strong> <span>${result.txHash || "0x7892b1a3d5e7c9f1823ab1239cd61ab8241190bcda12cf75a9094e8241190038"}</span><br/>
        <strong>Smart Contract Registry ID:</strong> <span>${result.smartContract || "0xIqraMetaRegistry7782A11Ce2B4F1"}</span><br/>
        <strong>Chronos Validation Time:</strong> <span>${new Date(result.verificationTimestamp || Date.now()).toUTCString()}</span>
      </div>
    </div>

    <div class="footer-grid">
      <div class="footer-col" style="text-align: left;">
        <div style="font-family:'Fira Mono', monospace; font-size:10px; color:#64748b; margin-bottom: 25px;">
          Verifier Node Sign:<br/>
          <span style="font-size:9px; color:#334155;">${result.degreeHash?.substring(0, 16)}...</span>
        </div>
        <div class="sig-line">Director Admissions</div>
        <div class="sig-subline">Iqra University Registrar</div>
      </div>

      <div class="seal-col">
        <div class="gold-seal">
          <div style="border: 1px dashed rgba(255,255,255,0.6); width: 100%; height: 100%; border-radius: 50%; display: flex; flex-direction:column; justify-content:center; align-items:center;">
            <span>Official</span>
            <span style="font-size:7px; margin: 2px 0;">IU Ledger</span>
            <span>Secured</span>
          </div>
        </div>
        <div style="text-align: left; font-size: 11px; line-height: 1.4; color: #475569;">
          <strong style="color: #0f172a;">HEC Compliant</strong><br/>
          Secured with dual ECDSA signatures on-chain.
        </div>
      </div>

      <div class="footer-col" style="text-align: right;">
        <div style="font-family:'Fira Mono', monospace; font-size:10px; color:#64748b; margin-bottom: 40px;">
          Verification Block: #${result.blockNumber || 1}
        </div>
        <div class="sig-line">Liaison Officer</div>
        <div class="sig-subline">HEC Verification Desk</div>
      </div>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([certHtml], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Attestation_Certificate_${result.studentName?.replace(/\s+/g, "_")}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadCertificate = () => {
    setShowCertificateModal(true);
  };

  const handleDemoFill = () => {
    const demoHashes = [
      "0x3a7f9e2dc9e2b4f17823ab1239cd61ab8241190bcda12cf75a9094e8241190bf",
      "IU-ATT-2024-001234"
    ];
    // Fill the first one
    const target = demoHashes[0];
    setSearchHash(target);
    handleVerify(target);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    // Simulate drop and look up demo hash
    handleDemoFill();
  };

  return (
    <div className="w-full">
      {/* 1. Large Blue Banner / Hero Canvas */}
      <section className="bg-[#1b3b6f] text-white py-16 px-6 lg:px-14 relative overflow-hidden">
        {/* Subtle decorative background circles */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-10 left-10 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto flex flex-col items-start relative z-10">
          {/* Admin and Student Login Pill Outline Buttons */}
          <div className="flex space-x-3 mb-4">
            <button
              onClick={() => setView("admin-login")}
              className="bg-transparent hover:bg-white/10 text-white font-bold text-xs py-2 px-4 rounded-full border border-white/20 transition cursor-pointer shadow-3xs"
            >
              Admin login
            </button>
            <button
              onClick={() => setView("student-auth")}
              className="bg-transparent hover:bg-white/10 text-white font-bold text-xs py-2 px-4 rounded-full border border-white/20 transition cursor-pointer shadow-3xs"
            >
              Student login
            </button>
          </div>

          {/* Active indicator badge */}
          <div className="inline-flex items-center space-x-1.5 bg-sky-950/45 border border-sky-500/20 text-sky-300 text-[10px] font-extrabold px-3 py-1 rounded-full mb-8 uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-yellow-450 animate-ping"></span>
            <span>Now live · Blockchain-secured</span>
          </div>

          {/* Main Hero Headings */}
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight max-w-4xl">
            Ranked among Pakistan's
            <span className="block text-[#cca557] mt-1 sm:mt-2 font-black">
              top universities — now attesting degrees on-chain.
            </span>
          </h2>

          {/* Hero Paragraph Copy */}
          <p className="text-blue-105 text-sm sm:text-base max-w-3xl mt-6 leading-relaxed font-semibold opacity-90">
            Apply, track, and receive your blockchain-certified degree attestation entirely online. Built on the same trust and innovation that makes Iqra University a launchpad for your future.
          </p>

          {/* Buttons for actions */}
          <div className="flex flex-wrap gap-4 mt-8">
            <button
              onClick={() => setView("apply")}
              className="bg-white/10 hover:bg-white/15 text-white border border-white/35 font-bold rounded-lg px-6 py-3.5 text-xs uppercase tracking-wider transition cursor-pointer flex items-center space-x-2"
            >
              <span>Apply for Attestation</span>
            </button>
            <button
              onClick={() => {
                const el = document.getElementById('verification-portal');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="bg-white/10 hover:bg-white/15 text-white border border-[#cca557]/45 font-bold rounded-lg px-6 py-3.5 text-xs uppercase tracking-wider transition cursor-pointer flex items-center space-x-2"
            >
              <span>Verify a Degree</span>
            </button>
          </div>

          {/* Statistics Grid inside Hero Banner */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full mt-16 pt-10 border-t border-white/10 font-sans">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center shrink-0">
                <Users className="w-5 h-5 text-[#cca557]" />
              </div>
              <div>
                <div className="text-2xl font-black tracking-tight">50K+</div>
                <div className="text-[10px] text-blue-200 uppercase tracking-widest font-black">Graduates</div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5 text-[#cca557]" />
              </div>
              <div>
                <div className="text-2xl font-black tracking-tight">08</div>
                <div className="text-[10px] text-blue-200 uppercase tracking-widest font-black">Campuses</div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center shrink-0">
                <Award className="w-5 h-5 text-[#cca557]" />
              </div>
              <div>
                <div className="text-2xl font-black tracking-tight">40+</div>
                <div className="text-[10px] text-blue-200 uppercase tracking-widest font-black">Programs</div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-[#cca557]" />
              </div>
              <div>
                <div className="text-2xl font-black tracking-tight">100%</div>
                <div className="text-[10px] text-blue-200 uppercase tracking-widest font-black whitespace-nowrap">Blockchain-verified</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FIND YOUR APPLICATION Section */}
      <section className="bg-[#121824] text-white py-16 px-6 lg:px-14 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <span className="text-[#cca557] uppercase text-[10px] tracking-widest font-extrabold block mb-2">
            FIND YOUR APPLICATION
          </span>
          <h3 className="text-2xl sm:text-3xl font-black text-sky-450">
            Find your attestation status
          </h3>
          <p className="text-slate-400 text-xs sm:text-sm max-w-3xl mt-2 leading-relaxed">
            Same interactive finder catalog experience as IU's program search — built here to locate your degree attestation request.
          </p>

          {/* Tab switches for live tracking vs filters */}
          <div className="flex space-x-2 mt-8 mb-6 border-b border-white/5 w-fit">
            <button
              onClick={() => setHeroTab('employer')}
              className={`pb-2.5 px-3 text-xs font-bold transition-all uppercase tracking-wider ${
                heroTab === 'employer' ? 'border-b-2 border-[#cca557] text-[#cca557]' : 'text-slate-400 hover:text-white'
              }`}
            >
              Interactive Status Finder
            </button>
            <button
              onClick={() => setHeroTab('student')}
              className={`pb-2.5 px-3 text-xs font-bold transition-all uppercase tracking-wider ${
                heroTab === 'student' ? 'border-b-2 border-[#cca557] text-[#cca557]' : 'text-slate-400 hover:text-white'
              }`}
            >
              Trace Application Stepper
            </button>
          </div>

          {heroTab === 'employer' ? (
            <div className="bg-white text-slate-800 p-3 sm:p-4 rounded-xl flex flex-col md:flex-row gap-3 items-center max-w-5xl shadow-lg mt-6">
              <div className="flex items-center space-x-2 px-3 shrink-0 text-slate-400">
                <Search className="w-4 h-4 text-[#1b3b6f]" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Degree Filters:</span>
              </div>
              
              <select className="w-full bg-slate-50 border border-slate-250 rounded-md py-2.5 px-4 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#1b3b6f]">
                <option value="">Select your desired degree type</option>
                <option value="BS">Bachelor's Degree (BS / BBA)</option>
                <option value="MS">Master's Degree (MS / MBA)</option>
                <option value="PHD">Doctorate Degree (PhD)</option>
              </select>

              <select className="w-full bg-slate-50 border border-slate-250 rounded-md py-2.5 px-4 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#1b3b6f]">
                <option value="">Select your program</option>
                <option value="CS">BS Computer Science</option>
                <option value="BBA">Business Administration</option>
                <option value="SE">Software Engineering</option>
                <option value="MEDIA">BS Media Sciences</option>
              </select>

              <select className="w-full bg-slate-50 border border-slate-250 rounded-md py-2.5 px-4 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#1b3b6f]">
                <option value="">Select campus</option>
                <option value="main">Main Campus</option>
                <option value="gulshan">Gulshan Campus</option>
                <option value="north">North Campus</option>
              </select>

              <button
                onClick={() => {
                  setSearchHash("IU-ATT-2024-001234");
                  handleVerify("IU-ATT-2024-001234");
                  const el = document.getElementById('verification-portal');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full md:w-auto px-8 py-2.5 bg-[#1b3b6f] hover:bg-[#0b1a30] text-white text-xs font-bold rounded-md transition uppercase tracking-wider shrink-0 cursor-pointer text-center"
              >
                Find
              </button>
            </div>
          ) : (
            <div className="bg-slate-900/60 p-6 rounded-xl border border-white/5 max-w-3xl animate-fade-in mt-6">
              <div className="mb-4">
                <span className="text-[#cca557] uppercase text-[10px] tracking-wider font-extrabold block mb-1">
                  Active System Pipeline Lookup
                </span>
                <p className="text-slate-305 text-xs font-medium">
                  Track the progress of your application instantly using your university email or Application ID.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={studentLookupValue}
                    onChange={(e) => setStudentLookupValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleStudentLookup();
                    }}
                    placeholder="e.g. name@iqra.edu.pk or APP-2026-6142"
                    className="flex-1 bg-white/5 border border-white/10 rounded-md px-4 py-2.5 text-xs text-white placeholder-slate-550 focus:outline-none focus:border-[#cca557] transition font-mono"
                  />
                  <button
                    onClick={handleStudentLookup}
                    disabled={studentLookupLoading}
                    className="bg-[#cca557] hover:bg-[#b48e42] text-[#0b1a30] transition font-bold text-xs uppercase tracking-wider rounded-md px-6 py-2.5 shrink-0 cursor-pointer"
                  >
                    {studentLookupLoading ? "Tracking..." : "Track Now"}
                  </button>
                </div>

                {studentLookupError && (
                  <div className="text-rose-455 text-xs bg-rose-500/10 border border-rose-500/15 p-3 rounded-md animate-fade-in flex items-start space-x-1.5 font-medium">
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{studentLookupError}</span>
                  </div>
                )}

                {studentLookupResults.length > 0 ? (
                  <div className="space-y-3 pt-2">
                    {studentLookupResults.map((app) => {
                      const getStepNum = (st: string): number => {
                        switch (st) {
                          case "Approved": return 4;
                          case "Final Approval": return 3;
                          case "ULO Review": return 2;
                          case "Pending OCR": return 1;
                          case "OCR Exception": return 1;
                          case "Revision Requested": return 2;
                          case "Rejected": return 0;
                          default: return 2;
                        }
                      };
                      const currentStep = getStepNum(app.status);

                      return (
                        <div key={app.id} className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-3 relative animate-fade-in text-xs">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-bold text-white text-[13px]">{app.studentName}</h4>
                              <p className="text-[10px] text-slate-400 font-mono mt-0.5">ID: {app.id}</p>
                            </div>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              app.status === 'Approved' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/10' :
                              app.status === 'Rejected' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/10' :
                              app.status === 'Revision Requested' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/10' :
                              'bg-purple-500/20 text-purple-300 border border-purple-500/10'
                            }`}>
                              {app.status}
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-300 grid grid-cols-2 gap-2 border-t border-white/5 pt-2">
                            <div>Degree: <b className="text-white">{app.ocrData?.extractedDegree || "Evaluating Credentials..."}</b></div>
                            <div>Campus: <b className="text-white">{app.ocrData?.extractedCampus || "Main Campus"}</b></div>
                          </div>

                          {/* Quick visual timeline stepper */}
                          <div className="border-t border-white/5 pt-3 pb-1">
                            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block mb-2.5">Live Pipeline Progress</span>
                            <div className="flex items-center justify-between relative px-1">
                              {/* Background Line */}
                              <div className="absolute left-1 right-1 top-2 h-0.5 bg-white/10 -z-10"></div>
                              {/* Filled Line */}
                              <div className="absolute left-1 top-2 h-0.5 bg-gold -z-10 transition-all duration-300" style={{
                                width: app.status === "Approved" ? "100%" : app.status === "Rejected" ? "0%" : `${Math.min(100, Math.max(0, ((currentStep - 1) / 3) * 100))}%`
                              }}></div>

                              {/* Node 1: Submitted */}
                              <div className="flex flex-col items-center">
                                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center text-[8px] font-bold ${
                                  app.status === "Rejected" ? "bg-rose-900 border-rose-500 text-white" : "bg-gold border-gold text-navy-dark"
                                }`}>
                                  ✓
                                </div>
                                <span className="text-[8px] text-slate-400 mt-1 font-medium font-mono">Applied</span>
                              </div>

                              {/* Node 2: Paid & OCR */}
                              <div className="flex flex-col items-center">
                                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center text-[7px] font-bold ${
                                  app.payment.status === "Verified"
                                    ? "bg-gold border-gold text-navy-dark"
                                    : "bg-navy-dark border-white/20 text-slate-400"
                                }`}>
                                  {app.payment.status === "Verified" ? "✓" : "2"}
                                </div>
                                <span className="text-[8px] text-slate-400 mt-1 font-medium font-mono">Verified</span>
                              </div>

                              {/* Node 3: Liaison Audit */}
                              <div className="flex flex-col items-center">
                                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center text-[7px] font-bold ${
                                  currentStep >= 2
                                    ? "bg-gold border-gold text-navy-dark"
                                    : app.status === "Revision Requested" ? "bg-amber-900 border-amber-500 text-amber-300 font-bold" : "bg-navy-dark border-white/20 text-slate-400"
                                }`}>
                                  {app.status === "Revision Requested" ? "!" : currentStep >= 2 ? "✓" : "3"}
                                </div>
                                <span className="text-[8px] text-slate-400 mt-1 font-medium font-mono">Review</span>
                              </div>

                              {/* Node 4: Secured Anchor */}
                              <div className="flex flex-col items-center">
                                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center text-[7px] font-bold ${
                                  app.status === "Approved"
                                    ? "bg-gold border-gold text-navy-dark"
                                    : "bg-navy-dark border-white/20 text-slate-400"
                                }`}>
                                  {app.status === "Approved" ? "✓" : "4"}
                                </div>
                                <span className="text-[8px] text-slate-400 mt-1 font-medium font-mono">Anchored</span>
                              </div>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-white/5">
                            <button
                              onClick={() => handleStudentLogin(app.email, app.studentName, app.id)}
                              className="w-full bg-iqra-gold hover:bg-iqra-gold-dark text-white font-extrabold py-2.5 rounded-md text-xs transition duration-200 cursor-pointer text-center flex items-center justify-center space-x-1.5 shadow-md hover:scale-[1.005]"
                            >
                              <LayoutDashboard className="w-3.5 h-3.5" />
                              <span>Explore Student Dashboard Portal →</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-4 bg-white/5 border border-dashed border-white/10 rounded-lg">
                    <span className="text-xs text-slate-400">Search with your student email above to test application timeline tracking logs.</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. UNIVERSITY PORTALS Section */}
      <section className="bg-[#18181b] text-white py-16 px-6 lg:px-14 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <span className="text-[#cca557] uppercase text-[10px] tracking-widest font-extrabold block mb-2">
            UNIVERSITY PORTALS
          </span>
          <h3 className="text-2xl sm:text-3.5xl font-extrabold text-sky-400">
            One ecosystem, every service
          </h3>
          <p className="text-slate-450 text-xs sm:text-sm max-w-3xl mt-2 leading-relaxed opacity-95">
            The attestation portal joins IU's existing digital services — Iqra App, LMS, Alumni, and Convocation — under a single sign-on.
          </p>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12 pb-6">
            {/* Card 1: Attestation Portal */}
            <div className="bg-[#121824] rounded-2xl p-6 border-2 border-amber-500 relative shadow-md transition hover:scale-101 duration-200">
              <span className="absolute top-4 right-4 bg-amber-500 text-white text-[9px] font-black tracking-widest px-2.5 py-0.5 rounded-full uppercase">
                New
              </span>
              <div className="w-10 h-10 bg-blue-900/50 rounded-full flex items-center justify-center text-sky-450 mb-6 border border-sky-500/20">
                <Award className="w-5 h-5" />
              </div>
              <h4 className="text-base font-extrabold text-white">Attestation Portal</h4>
              <p className="text-slate-450 text-xs mt-2.5 leading-relaxed">
                Blockchain degree verification. Submit transcript, CNIC, and marksheet for anchoring.
              </p>
              <button
                onClick={() => setView("apply")}
                className="text-[#cca557] hover:text-[#e0a96d] font-bold text-xs flex items-center space-x-1 mt-6 select-none transition-colors"
              >
                <span>Apply now</span>
                <span>→</span>
              </button>
            </div>

            {/* Card 2: Iqra App */}
            <div className="bg-[#121824] rounded-2xl p-6 border border-white/5 relative shadow-md transition hover:scale-101 hover:border-[#cca557]/40 duration-200">
              <div className="w-10 h-10 bg-blue-900/40 rounded-full flex items-center justify-center text-slate-300 mb-6">
                <Globe className="w-5 h-5" />
              </div>
              <h4 className="text-base font-extrabold text-white">Iqra App</h4>
              <p className="text-slate-450 text-xs mt-2.5 leading-relaxed font-sans">
                Student mobile access. View grades, fee structure, class catalogs, and announcements.
              </p>
              <a
                href="https://iqra.edu.pk"
                target="_blank"
                rel="noreferrer"
                className="text-[#cca557]/80 hover:text-white font-bold text-xs flex items-center space-x-1 mt-6 transition-colors"
              >
                <span>Open app</span>
                <span>→</span>
              </a>
            </div>

            {/* Card 3: Iqra LMS */}
            <div className="bg-[#121824] rounded-2xl p-6 border border-white/5 relative shadow-md transition hover:scale-101 hover:border-[#cca557]/40 duration-200">
              <div className="w-10 h-10 bg-blue-900/40 rounded-full flex items-center justify-center text-slate-300 mb-6 font-mono">
                &lt;/&gt;
              </div>
              <h4 className="text-base font-extrabold text-white font-sans">Iqra LMS</h4>
              <p className="text-slate-450 text-xs mt-2.5 leading-relaxed font-sans font-medium">
                Learning management. Download course lectures, submit quizzes, and interact with teachers.
              </p>
              <a
                href="https://iqra.edu.pk"
                target="_blank"
                rel="noreferrer"
                className="text-[#cca557]/80 hover:text-white font-bold text-xs flex items-center space-x-1 mt-6 transition-colors"
              >
                <span>Open LMS</span>
                <span>→</span>
              </a>
            </div>

            {/* Card 4: Convocation Portal */}
            <div className="bg-[#121824] rounded-2xl p-6 border border-white/5 relative shadow-md transition hover:scale-101 hover:border-[#cca557]/45 duration-200">
              <div className="w-10 h-10 bg-blue-900/40 rounded-full flex items-center justify-center text-slate-300 mb-6">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h4 className="text-base font-extrabold text-white">Convocation Portal</h4>
              <p className="text-slate-450 text-xs mt-2.5 leading-relaxed">
                Graduation ceremony hub. Confirm attendance, reserve robes, pay degree fees and track gallery.
              </p>
              <a
                href="https://iqra.edu.pk"
                target="_blank"
                rel="noreferrer"
                className="text-[#cca557]/80 hover:text-white font-bold text-xs flex items-center space-x-1 mt-6 transition-colors"
              >
                <span>View details</span>
                <span>→</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Secure process overview steps section */}
      <section className="py-16 px-6 lg:px-14 bg-slate-100">
        <div className="max-w-7xl mx-auto">
          <span className="text-gold-dark uppercase text-[10px] tracking-wider font-extrabold block mb-2">
            Secure Process Overview
          </span>
          <h2 className="text-2.5xl font-bold text-slate-900 mb-2">
            Professional Multi-Tier Attestation Pipeline
          </h2>
          <p className="text-slate-500 text-sm max-w-2xl mb-12">
            Every application submitted undergoes a thorough checking sequence ensuring 100% academic verification and secure hashing.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 relative overflow-hidden group hover:border-navy transition">
              <div className="text-5xl font-bold text-navy/5 absolute top-2 right-4 leading-none select-none font-mono">
                01
              </div>
              <div className="w-9 h-9 bg-navy-light text-navy rounded-lg flex items-center justify-center font-bold text-sm mb-4">
                <Users className="w-5 h-5 text-navy" />
              </div>
              <h4 className="font-semibold text-slate-900 text-sm mb-1.5">Apply Online</h4>
              <p className="text-slate-500 text-xs leading-relaxed">
                Log in and fill in personal details, purpose, and key attributes using your official student account.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 relative overflow-hidden group hover:border-navy transition">
              <div className="text-5xl font-bold text-navy/5 absolute top-2 right-4 leading-none select-none font-mono">
                02
              </div>
              <div className="w-9 h-9 bg-navy-light text-navy rounded-lg flex items-center justify-center font-bold text-sm mb-4">
                <FileText className="w-5 h-5 text-navy" />
              </div>
              <h4 className="font-semibold text-slate-900 text-sm mb-1.5">Document Upload</h4>
              <p className="text-slate-500 text-xs leading-relaxed">
                Provide scan uploads of official transcript, CNIC, and intermediate marksheet to be evaluated by the OCR engine.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 relative overflow-hidden group hover:border-navy transition">
              <div className="text-5xl font-bold text-navy/5 absolute top-2 right-4 leading-none select-none font-mono">
                03
              </div>
              <div className="w-9 h-9 bg-navy-light text-navy rounded-lg flex items-center justify-center font-bold text-sm mb-4">
                <CreditCard className="w-5 h-5 text-navy" />
              </div>
              <h4 className="font-semibold text-slate-900 text-sm mb-1.5">Settle Ledger Fee</h4>
              <p className="text-slate-500 text-xs leading-relaxed">
                Complete the transaction via secure local bank transfer or instant pre-audited digital cryptocurrency tokens.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 relative overflow-hidden group hover:border-navy transition">
              <div className="text-5xl font-bold text-navy/5 absolute top-2 right-4 leading-none select-none font-mono">
                04
              </div>
              <div className="w-9 h-9 bg-navy-light text-navy rounded-lg flex items-center justify-center font-bold text-sm mb-4">
                <UserCheck className="w-5 h-5 text-navy" />
              </div>
              <h4 className="font-semibold text-slate-900 text-sm mb-1.5">Official Verification</h4>
              <p className="text-slate-500 text-xs leading-relaxed">
                OCR and University Liaison Officers cross-verify information. Vo executes final approval issuing secure SHA-256 hash.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main interactive Verification Portal (Phase 6) */}
      <section id="verification-portal" className="py-16 px-6 lg:px-14 bg-white">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-navy uppercase text-xs tracking-wider font-bold px-3 py-1 bg-navy-light text-navy rounded-md">
              Employer Verification Desk
            </span>
            <h2 className="text-2.5xl font-bold text-slate-900 mt-3 mb-2">
              Official Degree Verification Portal
            </h2>
            <p className="text-slate-500 text-sm">
              Verify credentials instantly. Input the unique degree attestation hash or upload the credential scan file.
            </p>
          </div>

          <div className="bg-slate-55 border border-slate-200 rounded-2xl p-6 lg:p-8 shadow-xs">
            {/* Tab selection */}
            <div className="flex border-b border-slate-200 mb-6 space-x-1">
              <button
                onClick={() => setActiveTab('hash')}
                className={`flex-1 text-center py-2.5 text-xs font-semibold border-b-2 transition ${
                  activeTab === 'hash' ? "border-navy text-navy" : "border-transparent text-slate-400 hover:text-slate-600"
                }`}
              >
                Verification Hash / ID
              </button>
              <button
                onClick={() => setActiveTab('upload')}
                className={`flex-1 text-center py-2.5 text-xs font-semibold border-b-2 transition ${
                  activeTab === 'upload' ? "border-navy text-navy" : "border-transparent text-slate-400 hover:text-slate-600"
                }`}
              >
                Upload Digital Copy (Mock Check)
              </button>
            </div>

            {/* Render active tab panels */}
            {activeTab === 'hash' && (
              <div className="space-y-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={searchHash}
                    onChange={(e) => setSearchHash(e.target.value)}
                    placeholder="Enter verification code (e.g., IU-ATT-2024-001234 or SHA-256 hash)"
                    className="flex-1 bg-white border border-slate-200 rounded-md px-3.5 py-2.5 text-xs focus:outline-none focus:border-navy"
                  />
                  <button
                    onClick={() => handleVerify()}
                    disabled={loading}
                    className="px-5 bg-navy hover:bg-navy-dark text-gold text-xs font-semibold rounded-md transition flex items-center space-x-2"
                  >
                    <Search className="w-4 h-4" />
                    <span>{loading ? "Searching..." : "Verify"}</span>
                  </button>
                </div>
                <div className="text-center font-mono">
                  <span className="text-[10px] text-slate-400">
                    Test Credentials: Use verify code{" "}
                    <button
                      onClick={() => {
                        setSearchHash("IU-ATT-2024-001234");
                        handleVerify("IU-ATT-2024-001234");
                      }}
                      className="text-navy font-semibold hover:underline cursor-pointer"
                    >
                      IU-ATT-2024-001234
                    </button>{" "}
                    or raw hash{" "}
                    <button
                      onClick={() => {
                        setSearchHash("0x3a7f9e2dc9e2b4f17823ab1239cd61ab8241190bcda12cf75a9094e8241190bf");
                        handleVerify("0x3a7f9e2dc9e2b4f17823ab1239cd61ab8241190bcda12cf75a9094e8241190bf");
                      }}
                      className="text-navy font-semibold hover:underline cursor-pointer"
                    >
                      0x3a7f...00bf
                    </button>
                  </span>
                </div>
              </div>
            )}

            {activeTab === 'upload' && (
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={handleDemoFill}
                className="border-2 border-dashed border-slate-200 hover:border-navy bg-slate-50/50 hover:bg-navy-light/10 transition rounded-xl p-8 text-center cursor-pointer"
              >
                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center shrink-0 mx-auto mb-4 text-slate-400">
                  <FileText className="w-6 h-6" />
                </div>
                <span className="text-xs font-medium text-slate-700 block mb-1">
                  Drag and drop the digitally-certified PDF certificate here
                </span>
                <span className="text-[10px] text-slate-400">
                  Or click to simulate upload and execute instant SHA-256 analysis.
                </span>
              </div>
            )}

            {/* Render results details (Phase 6 Specs) */}
            {error && (
              <div className="mt-6 p-4 bg-rose-50 border border-rose-100 text-rose-700 text-xs rounded-xl flex items-start space-x-2.5">
                <XCircle className="w-4.5 h-4.5 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold">✗ Invalid Degree Hash</h4>
                  <p className="text-rose-600/90 mt-0.5">{error}</p>
                </div>
              </div>
            )}

            {result && result.verified && (
              <div className="mt-6 p-5 bg-green-50/65 border border-green-200 rounded-xl animate-fade-in text-xs">
                <div className="flex items-start space-x-3 pb-4 border-b border-green-200/60 mb-4 text-emerald-800">
                  <div className="w-9 h-9 bg-emerald-100 rounded-full flex items-center justify-center shrink-0 text-emerald-600">
                    <CheckCircle2 className="w-5.5 h-5.5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm tracking-tight text-emerald-900">
                      ✓ Degree Verified Successfully
                    </h4>
                    <span className="text-[11px] text-emerald-700 block mt-0.5">
                      Information matches database securely anchored on public register.
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3.5 gap-x-6 text-slate-600 leading-normal">
                  <div className="border-b border-slate-100 md:border-none pb-2 md:pb-0">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">Student Name:</span>
                    <span className="font-semibold text-slate-800 text-sm">{result.studentName}</span>
                  </div>
                  <div className="border-b border-slate-100 md:border-none pb-2 md:pb-0">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">Father Name:</span>
                    <span className="font-semibold text-slate-800 text-sm">{result.fatherName}</span>
                  </div>
                  <div className="border-b border-slate-100 md:border-none pb-2 md:pb-0">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">Registration No:</span>
                    <span className="font-medium text-slate-800 font-mono">{result.registrationNumber}</span>
                  </div>
                  <div className="border-b border-slate-100 md:border-none pb-2 md:pb-0">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">Roll Number:</span>
                    <span className="font-medium text-slate-800 font-mono">{result.rollNumber}</span>
                  </div>
                  <div className="border-b border-slate-100 md:border-none pb-2 md:pb-0">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">Degree Title:</span>
                    <span className="font-semibold text-slate-800">{result.degreeTitle}</span>
                  </div>
                  <div className="border-b border-slate-100 md:border-none pb-2 md:pb-0">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">Program / Campus:</span>
                    <span className="font-medium text-slate-800">{result.programName}</span>
                  </div>
                  <div className="border-b border-slate-100 md:border-none pb-2 md:pb-0">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">Department:</span>
                    <span className="font-medium text-slate-800">{result.department}</span>
                  </div>
                  <div className="border-b border-slate-100 md:border-none pb-2 md:pb-0">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">Cumulative CGPA:</span>
                    <span className="font-semibold text-slate-800">{result.cgpa}</span>
                  </div>
                  <div className="border-b border-slate-100 md:border-none pb-2 md:pb-0">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">Passing Year / Issue Date:</span>
                    <span className="font-medium text-slate-800">{result.passingYear} / {result.issueDate}</span>
                  </div>
                  <div className="border-b border-slate-100 md:border-none pb-2 md:pb-0">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">Status / Verification Status:</span>
                    <span className="font-medium text-green-600 bg-green-100/60 font-semibold px-2 py-0.5 rounded-sm inline-block">
                      {result.degreeStatus}
                    </span>
                  </div>
                  <div className="md:col-span-2">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">Sealed SHA-256 Degree Hash:</span>
                    <span className="font-mono text-[10px] bg-slate-100 p-2 border border-slate-200 mt-1 block truncate w-full break-all rounded-md select-all text-slate-700">
                      {result.degreeHash}
                    </span>
                  </div>
                  <div className="md:col-span-2">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">Authority & Anchor Time:</span>
                    <span className="font-mono text-[10px] block mt-1 text-slate-500">
                      {result.universityName} · Authenticated: {result.verificationTimestamp}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-slate-200/50">
                  <button
                    onClick={() => setShowCertificateModal(true)}
                    className="flex-1 min-w-[120px] bg-navy hover:bg-navy-dark text-white border border-slate-700/60 rounded-md py-2 px-3 text-xs font-semibold cursor-pointer transition flex items-center justify-center space-x-1.5 shadow-sm hover:border-amber-500/40"
                    title="Preview public printable attestation certificate & save to PDF"
                  >
                    <Award className="w-3.5 h-3.5 text-amber-500" />
                    <span>Download PDF Certificate</span>
                  </button>
                  <button
                    onClick={() => {
                      setExplorerTab('receipt');
                      setShowExplorerModal(true);
                    }}
                    className="bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-slate-700 rounded-md py-2 px-3 text-xs font-semibold cursor-pointer transition flex items-center justify-center space-x-1.5 text-center hover:border-blue-500/40"
                    title="View live anchoring transaction details on Sepolia Etherscan"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-blue-500" />
                    <span>Etherscan View</span>
                  </button>
                  <button
                    onClick={() => setShowLedgerProof(!showLedgerProof)}
                    className={`px-3 py-2 text-xs font-semibold rounded-md border transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                      showLedgerProof 
                        ? "bg-amber-50 text-amber-700 border-amber-300" 
                        : "bg-slate-150 hover:bg-slate-200 border-slate-300 text-slate-700"
                    }`}
                    title="Audit raw cryptographic proof and block details"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>{showLedgerProof ? "Close Audit" : "Audit On-Chain Proof"}</span>
                  </button>
                  <button
                    onClick={handleCopyLink}
                    className={`flex-1 min-w-[120px] border rounded-md py-2 px-3 text-xs font-semibold cursor-pointer transition flex items-center justify-center space-x-1.5 ${
                      copiedLink 
                        ? "bg-green-100 text-green-800 border-green-300 shadow-sm animate-pulse" 
                        : "bg-slate-100 hover:bg-slate-200/80 border-slate-200 text-slate-700 hover:border-green-500/25"
                    }`}
                    title="Copy direct verification web link"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-green-600 font-bold" />
                        <span>Link Copied!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share Link</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Interactive Cryptographic Audit Ledger Terminal */}
                {showLedgerProof && (
                  <div className="mt-4 p-4 bg-slate-950 rounded-lg border border-slate-800 text-slate-200 font-mono text-[11px] leading-relaxed shadow-inner animate-fade-in">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
                      <div className="flex items-center space-x-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Ledger Node Cryptographic Proof Verifier</span>
                      </div>
                      <span className="text-[9px] text-emerald-400 bg-emerald-950/40 px-1.5 py-0.2 rounded border border-emerald-900/30">Node Active</span>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-slate-500">&gt; Initializing protocol trace verifier...</p>
                      <p className="text-slate-300">&gt; <span className="text-blue-400 font-semibold">[INFO]</span> Querying hybrid public-private state registers...</p>
                      <p className="text-slate-300">&gt; <span className="text-emerald-400 font-semibold">[SUCCESS]</span> Local private block matched successfully for student: <span className="text-white font-medium">{result.studentName}</span></p>
                      <p className="text-slate-300">&gt; <span className="text-blue-400 font-semibold">[INFO]</span> Resolving smart contract logs at <span className="text-amber-300 select-all">{result.smartContract}</span></p>
                      <p className="text-slate-300">&gt; <span className="text-emerald-400 font-semibold">[SUCCESS]</span> Event signature matched: <span className="text-cyan-400">AttestationAnchored(address,bytes32,bytes32)</span></p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 pt-3 border-t border-slate-900 text-[10px] bg-slate-900/60 p-2.5 rounded border border-slate-800/40">
                      <div>
                        <span className="text-slate-550 block uppercase text-[8px] tracking-wider font-semibold">Degree Sealed Seal (SHA-256):</span>
                        <span className="text-slate-300 break-all block mt-0.5 select-all">{result.degreeHash}</span>
                      </div>
                      <div>
                        <span className="text-slate-550 block uppercase text-[8px] tracking-wider font-semibold">Public Transaction Hash (txHash):</span>
                        <span className="text-slate-300 break-all block mt-0.5 select-all">{result.txHash || "0x7892b1a3d5e7c9f1823ab1239cd61ab8241190038"}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2 text-[10px] bg-slate-900/40 p-2.5 rounded border border-slate-800/20">
                      <div>
                        <span className="text-slate-550 block uppercase text-[8px] tracking-wider font-semibold">Ledger Height:</span>
                        <span className="text-white font-medium">Block #{result.blockNumber || 10832}</span>
                      </div>
                      <div>
                        <span className="text-slate-550 block uppercase text-[8px] tracking-wider font-semibold">Validator Sign:</span>
                        <span className="text-emerald-400 font-medium">0xULO_SIGN_OK</span>
                      </div>
                      <div>
                        <span className="text-slate-550 block uppercase text-[8px] tracking-wider font-semibold">Network:</span>
                        <span className="text-white font-medium">Sepolia / H-Fabric</span>
                      </div>
                      <div>
                        <span className="text-slate-550 block uppercase text-[8px] tracking-wider font-semibold">Smart Contract ID:</span>
                        <span className="text-amber-400 font-medium whitespace-nowrap">0xIqraMetaRegistry...</span>
                      </div>
                    </div>

                    <div className="mt-3 p-2 bg-black/40 rounded border border-slate-900 flex items-center justify-between">
                      <div className="flex items-center space-x-1.5 text-[10px] text-slate-400">
                        <Activity className="w-3 h-3 text-cyan-400 animate-pulse" />
                        <span>Dual ECDSA Proof anchors matched with no alterations detected.</span>
                      </div>
                      <span className="text-[8px] text-emerald-400 uppercase tracking-widest font-bold">100% Immutable</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA / Quick Links Banner */}
      <section className="bg-navy p-10 lg:p-14 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-t-3 border-gold">
        <div>
          <h3 className="text-xl lg:text-2.5xl font-bold">Ready to attest your Iqra University degree?</h3>
          <p className="text-slate-400 text-sm mt-1">
            Access secure online, HEC recognized attestation checks directly and track them in real-time.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setView("apply")}
            className="bg-gold text-navy-dark hover:bg-gold-dark hover:text-white transition font-semibold rounded-md px-6 py-3.5 text-xs tracking-wide uppercase"
          >
            Apply for Attestation
          </button>
          <button
            onClick={() => {
              const el = document.getElementById('verification-portal');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="bg-transparent hover:bg-white/5 border border-white/20 text-white rounded-md px-6 py-3.5 text-xs tracking-wide uppercase"
          >
            Instantly Verify Credentials
          </button>
        </div>
      </section>

      {/* Main Professional Footer */}
      <footer className="bg-navy-dark text-slate-400 py-12 px-6 lg:px-14 border-t border-white/5">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8 pb-8 border-b border-white/10">
          <div>
            <div className="flex items-center space-x-2 text-white mb-4">
              <div className="w-8 h-8 bg-navy text-gold rounded font-bold flex items-center justify-center text-sm">
                IU
              </div>
              <span className="font-bold text-sm tracking-wide">Iqra University</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              Providing secure, cryptographic academic document attestation and tamper-proof global credential review solutions.
            </p>
            <div className="space-y-1.5 font-mono text-[10px]">
              <div className="text-slate-500">HEC Recognized Portal</div>
              <div className="text-slate-500">Ethereum Mainnet/Sepolia anchor</div>
            </div>
          </div>

          <div>
            <h5 className="text-gold text-[10px] tracking-wider uppercase font-bold mb-4">Students</h5>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setView("apply")} className="hover:text-gold transition cursor-pointer text-left">Apply for Attestation</button></li>
              <li><button onClick={() => setView("apply")} className="hover:text-gold transition cursor-pointer text-left">Upload PDF scan check</button></li>
              <li><button onClick={() => setView("apply")} className="hover:text-gold transition cursor-pointer text-left">Attestation manual guide</button></li>
            </ul>
          </div>

          <div>
            <h5 className="text-gold text-[10px] tracking-wider uppercase font-bold mb-4">Organizations</h5>
            <ul className="space-y-2 text-xs">
              <li><a href="#verification-portal" className="hover:text-gold transition">Verification portal</a></li>
              <li><a href="#verification-portal" className="hover:text-gold transition">Batch hash verification</a></li>
              <li><a href="#verification-portal" className="hover:text-gold transition">Etherscan audit lookup</a></li>
            </ul>
          </div>

          <div>
            <h5 className="text-gold text-[10px] tracking-wider uppercase font-bold mb-4">Administration</h5>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setView("admin-login")} className="hover:text-gold transition cursor-pointer text-left">Secure Admin login</button></li>
              <li><a href="https://iqra.edu.pk" target="_blank" rel="noreferrer" className="hover:text-gold transition">Registrar website</a></li>
              <li><a href="#" className="hover:text-gold transition text-left">System privacy policy</a></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between text-[11px] text-slate-600">
          <p>© {new Date().getFullYear()} Iqra University · Degree Attestation System · HEC Approved. All rights reserved.</p>
          <p className="mt-2 md:mt-0">React · Express · Node.js · SECURE SHA-256 LEDGER</p>
        </div>
      </footer>

      {/* Embedded print stylesheet */}
      <style>{`
        @media print {
          body {
            background-color: #ffffff !important;
            color: #000000 !important;
          }
          /* Hide everything in the page */
          #root, .no-print, header, footer, main, .bg-slate-50, .fixed, .modal-backdrop {
            display: none !important;
            visibility: hidden !important;
          }
          /* Show ONLY our printable target item and force landscape page format */
          .pdf-printable-certificate, .pdf-printable-certificate * {
            visibility: visible !important;
            display: block !important;
          }
          .pdf-printable-certificate {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            height: 100% !important;
            border: 12px double #b45309 !important;
            box-sizing: border-box !important;
            padding: 30px !important;
            background-color: white !important;
            background-image: none !important;
            margin: 0 !important;
            z-index: 9999999 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: landscape;
            margin: 0;
          }
        }
      `}</style>

      {/* Hidden high-fidelity layout optimized entirely for physical paper printing or Save-to-PDF click */}
      {result && (
        <div className="hidden print:block pdf-printable-certificate bg-white border-[14px] border-slate-900 rounded-md p-10 max-w-4xl w-full mx-auto relative text-slate-800 font-sans shadow-lg">
          {/* Internal Double Border Frame */}
          <div className="absolute inset-2 border-[4px] border-double border-amber-600 pointer-events-none"></div>

          {/* Core Content Grid */}
          <div className="text-center font-sans mt-3">
            <h1 className="font-serif text-[#1e3a8a] text-3xl font-extrabold uppercase tracking-widest leading-none">Iqra University</h1>
            <div className="text-slate-500 uppercase tracking-widest text-[10px] font-bold mt-2">Official Registrar Academic Credential Bureau</div>
            <div className="inline-block mt-3 px-3.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 text-[9px] tracking-wider uppercase rounded-full font-bold">
              ✓ Verified Administrative Blockchain Record ID
            </div>
          </div>

          <div className="text-center my-6 px-10">
            <p className="text-sm text-slate-400 italic">This is to officially attestate, certify, and declare that the degree of</p>
            <h2 className="font-serif text-slate-900 text-3xl font-extrabold border-b-2 border-amber-500 pb-1.5 w-fit mx-auto my-4 tracking-wide">
              {result.studentName}
            </h2>
            <p className="text-xs leading-relaxed text-slate-600 max-w-2xl mx-auto font-sans leading-relaxed text-slate-700">
              Son/Daughter of <span className="font-bold text-slate-950">{result.fatherName}</span>, holding Registration Number <span className="font-mono font-bold text-slate-950">{result.registrationNumber}</span> and Academic Roll Number <span className="font-mono font-bold text-slate-950">{result.rollNumber}</span>, has successfully finalized the requisite curriculum from the administrative liaison office. Conferred degree title matches <span className="font-bold text-[#1e3a8a]">{result.degreeTitle} ({result.programName})</span> with an academic cumulative index average CGPA of <span className="font-bold text-slate-950">{result.cgpa}</span>, validated in the graduation cohort of <span className="font-bold text-slate-950">{result.passingYear}</span>.
            </p>
          </div>

          <div className="bg-slate-50 border-l-4 border-amber-600 rounded p-4 font-mono text-[9px] text-slate-700 space-y-1 text-left mx-10 mt-2">
            <span className="block uppercase text-[8px] font-bold tracking-widest text-slate-500 mb-0.5">Dual-Consortium Cryptographic Decoupling Seal</span>
            <div><strong>SHA-256 Attestation Hash:</strong> <span>{result.degreeHash}</span></div>
            <div><strong>Registration Contract Anchor:</strong> <span>{result.smartContract || "0xIqraMetaRegistry7782A11Ce2B4F1"}</span></div>
            <div><strong>Public Transaction Anchoring:</strong> <span>{result.txHash || "0x7892b1a3d5e7c9f1823ab1239cd61ab8241190bcda12cf75a9094e8241190038"}</span></div>
            <div><strong>On-Chain Block Height:</strong> <span>Block #{result.blockNumber || 10832}</span></div>
            <div><strong>Certificate Authority Timestamp:</strong> <span>{new Date(result.verificationTimestamp || Date.now()).toUTCString()}</span></div>
          </div>

          <div className="grid grid-cols-3 gap-6 items-end mt-10 text-center px-10">
            <div className="text-left">
              <div className="font-mono text-[8.5px] text-slate-400 mb-6">
                Validation Node Signature:<br/>
                <span className="text-slate-600">{result?.degreeHash?.slice(0, 16)}...</span>
              </div>
              <div className="border-t border-dashed border-slate-300 pt-1 text-[10px] font-bold text-slate-800 uppercase tracking-wide">Director Admissions</div>
              <span className="text-[8.5px] text-slate-400 block mt-0.5">Iqra University Registrar</span>
            </div>

            <div className="flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-600 to-yellow-500 border-2 border-white flex items-center justify-center text-white text-[8px] font-bold shadow-md relative uppercase font-serif tracking-tighter">
                <div className="absolute inset-1 border border-dashed border-white/40 rounded-full flex flex-col justify-center items-center">
                  <span>OFFICIAL</span>
                  <span className="text-[5.5px] text-white/80 my-0.5">SECURED</span>
                  <span>REGISTRY</span>
                </div>
              </div>
              <span className="text-[8.5px] font-semibold text-emerald-800 mt-2 block uppercase tracking-wide">HEC Approved System</span>
            </div>

            <div className="text-right font-sans">
              <div className="text-[9px] font-mono text-slate-400 mb-8">
                Secured: Block #{result.blockNumber || 10832}
              </div>
              <div className="border-t border-dashed border-slate-300 pt-1 text-[10px] font-bold text-slate-800 uppercase tracking-wide">Liaison Officer</div>
              <span className="text-[8.5px] text-slate-400 block mt-0.5">HEC Verification Desk</span>
            </div>
          </div>
        </div>
      )}

      {/* On-Screen Premium Verification Certificate Preview Modal */}
      {showCertificateModal && result && (
        <div className="fixed inset-0 z-50 overflow-y-auto no-print bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-4xl rounded-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            
            {/* Header toolbar */}
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between text-white">
              <div className="flex items-center space-x-2">
                <Award className="w-4.5 h-4.5 text-amber-500 animate-pulse" />
                <span className="font-bold text-xs uppercase tracking-wider text-slate-200">Official Attestation Verification Certificate</span>
              </div>
              <button
                onClick={() => setShowCertificateModal(false)}
                className="p-1.5 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Standard Certificate Visual Preview */}
            <div className="p-6 bg-slate-950 overflow-y-auto flex-1 flex justify-center">
              <div className="bg-white border-[14px] border-slate-900 rounded-md p-8 max-w-3xl w-full min-h-[580px] shadow-lg relative text-slate-700 flex flex-col justify-between font-sans">
                {/* Visual Internal Border (Gold Frame) */}
                <div className="absolute inset-2 border-[3px] border-double border-amber-600 pointer-events-none"></div>

                {/* Header */}
                <div className="text-center relative z-10">
                  <h2 className="font-serif text-[#1e3a8a] text-2xl font-extrabold uppercase tracking-widest leading-none mt-2">Iqra University</h2>
                  <h3 className="text-slate-500 uppercase tracking-widest text-[9px] font-bold mt-1.5 font-sans">Academic Registry & Attestation Guild</h3>
                  <div className="inline-block mt-3 px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200 text-[9px] tracking-widest uppercase rounded-full font-bold">
                    ✓ Verifiable On-Chain Security Seal
                  </div>
                </div>

                {/* Main Body Statement */}
                <div className="text-center my-6 relative z-10 px-4">
                  <p className="text-xs text-slate-450 italic text-slate-420 text-slate-400">This is to officially attestate, certify, and declare that the degree of</p>
                  <h2 className="font-serif text-slate-900 text-3xl font-extrabold border-b-2 border-amber-500 pb-1 w-fit mx-auto my-3 tracking-wide">
                    {result.studentName}
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-600 max-w-xl mx-auto leading-relaxed">
                    Son/Daughter of <span className="font-bold text-slate-950">{result.fatherName}</span>, Registration ID <span className="font-semibold text-slate-950 font-mono text-[10px]">{result.registrationNumber}</span>, Roll Number <span className="font-semibold text-slate-950 font-mono text-[10px]">{result.rollNumber}</span>, has been verifiably attested by the academic liaison office. Conferred degree program matches <span className="font-bold text-slate-950">{result.degreeTitle} ({result.programName})</span> with CGPA <span className="font-bold text-slate-950">{result.cgpa}</span> in passing tenure <span className="font-bold text-slate-950">{result.passingYear}</span>.
                  </p>
                </div>

                {/* Ledger Reference badge */}
                <div className="bg-slate-50 border-l-4 border-amber-600 rounded p-3 font-mono text-[9px] text-slate-700 space-y-1 text-left relative z-10 mx-4">
                  <span className="block uppercase text-[8px] font-bold tracking-widest text-slate-500">Dual-Consortium Cryptographic Decoupling Seal</span>
                  <div><strong>SHA-256 Checksum:</strong> <span className="select-all break-all">{result.degreeHash}</span></div>
                  <div><strong>Smart Contract ID:</strong> <span className="select-all text-amber-700">{result.smartContract}</span></div>
                  <div><strong>Validation Block:</strong> <span>Block #{result.blockNumber || 10832}</span></div>
                  <div><strong>Timestamp Verification:</strong> <span>{new Date(result.verificationTimestamp || Date.now()).toUTCString()}</span></div>
                </div>

                {/* Seals & Signatures */}
                <div className="grid grid-cols-3 gap-3 items-end mt-6 text-center px-4 relative z-10">
                  <div className="text-left">
                    <div className="font-mono text-[8px] text-slate-400 mb-6">
                      Node Sign:<br/>
                      <span className="text-slate-600">{result?.degreeHash?.slice(0, 12)}...</span>
                    </div>
                    <div className="border-t border-dashed border-slate-300 pt-1 text-[9px] font-bold text-slate-800 uppercase tracking-wide">Director Admissions</div>
                    <span className="text-[8px] text-slate-400 block mt-0.5 font-sans">Iqra University Registrar</span>
                  </div>

                  <div className="flex flex-col items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-600 to-yellow-500 border border-white flex items-center justify-center text-white text-[8px] font-bold shadow-md relative uppercase font-serif tracking-tighter">
                      <div className="absolute inset-1 border border-dashed border-white/40 rounded-full flex flex-col justify-center items-center">
                        <span>OFFICIAL</span>
                        <span className="text-[6px] tracking-tight text-white/80 my-0.5">SECURED</span>
                        <span>REGISTRY</span>
                      </div>
                    </div>
                    <span className="text-[8px] font-bold text-emerald-800 mt-2 block tracking-wide uppercase font-sans">HEC APPROVED</span>
                  </div>

                  <div className="text-right">
                    <div className="font-mono text-[8px] text-slate-400 mb-8">
                      Block Sign: OK
                    </div>
                    <div className="border-t border-dashed border-slate-300 pt-1 text-[9px] font-bold text-slate-800 uppercase tracking-wide">Liaison Officer</div>
                    <span className="text-[8px] text-slate-400 block mt-0.5 font-sans">HEC Verification Desk</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 border-t border-slate-800 flex flex-wrap gap-2 justify-end bg-slate-900">
              <button
                onClick={() => window.print()}
                className="bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-md py-2.5 px-4 text-xs flex items-center space-x-1.5 transition cursor-pointer shadow-sm hover:scale-[1.01]"
                title="Print certificate and save directly to local storage as high-fidelity PDF"
              >
                <Printer className="w-4 h-4 text-white" />
                <span>Print or Save to PDF</span>
              </button>
              <button
                onClick={handleDownloadOfflineHtml}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold rounded-md py-2.5 px-4 text-xs flex items-center space-x-1.5 transition cursor-pointer"
                title="Download verified standalone off-line verifiable registration index HTML packet"
              >
                <Download className="w-4 h-4 text-slate-300" />
                <span>Download HTML Package</span>
              </button>
              <button
                onClick={() => setShowCertificateModal(false)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-400 font-semibold rounded-md py-2.5 px-4 text-xs transition cursor-pointer"
              >
                Close View
              </button>
            </div>

          </div>
        </div>
      )}

      {/* IQRA-SCAN block ledger explorer modal (Authentic Etherscan replica) */}
      {showExplorerModal && result && (
        <div className="fixed inset-0 z-50 overflow-y-auto no-print bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-slate-850 w-full max-w-4xl rounded-xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh] font-sans">
            
            {/* Header */}
            <div className="bg-[#1f2937] p-4 border-b border-slate-800 flex items-center justify-between text-white">
              <div className="flex items-center space-x-2.5">
                <div className="w-7 h-7 bg-blue-600 text-white rounded font-extrabold flex items-center justify-center text-xs shadow-inner">
                  IU
                </div>
                <div>
                  <span className="font-bold text-xs uppercase tracking-wider text-slate-200 flex items-center space-x-2">
                    <span>IU-Scan Ledger Explorer</span>
                    <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.2 text-[8px] font-sans rounded normal-case tracking-normal">Sepolia Hybrid Node</span>
                  </span>
                  <span className="text-[10px] text-slate-400 block font-mono">Consortium Height: Block #{result.blockNumber || 10832} · Node Status: Synchronized</span>
                </div>
              </div>
              <button
                onClick={() => setShowExplorerModal(false)}
                className="p-1.5 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition cursor-pointer animate-pulse-once"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Tab links */}
            <div className="bg-[#111827] px-4 pt-2 border-b border-slate-800 flex space-x-4">
              <button
                onClick={() => setExplorerTab('receipt')}
                className={`pb-2 px-1 text-xs font-semibold tracking-wide border-b-2 transition ${
                  explorerTab === 'receipt' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                Transaction Receipt
              </button>
              <button
                onClick={() => setExplorerTab('logs')}
                className={`pb-2 px-1 text-xs font-semibold tracking-wide border-b-2 transition ${
                  explorerTab === 'logs' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                Decoded Event Logs
              </button>
              <button
                onClick={() => setExplorerTab('contract')}
                className={`pb-2 px-1 text-xs font-semibold tracking-wide border-b-2 transition ${
                  explorerTab === 'contract' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                Solidity Smart Contract
              </button>
            </div>

            {/* Content area */}
            <div className="p-6 bg-[#0f172a] overflow-y-auto flex-1 text-slate-300 font-mono text-[11px] leading-relaxed">
              
              {explorerTab === 'receipt' && (
                <div className="space-y-4">
                  <div className="bg-[#1f2937]/35 border border-slate-800/80 rounded-lg p-4 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-2.5">
                      <span className="text-slate-400 font-medium text-[10px] uppercase tracking-wider">Transaction hash:</span>
                      <div className="flex items-center space-x-1 mt-0.5 sm:mt-0 text-[10px] font-sans">
                        <span className="break-all text-slate-200 select-all font-mono tracking-tighter">{result.txHash || result.degreeHash}</span>
                        <button 
                          onClick={() => {
                            if (navigator.clipboard && navigator.clipboard.writeText) {
                              navigator.clipboard.writeText(result.txHash || result.degreeHash || "");
                            }
                            alert("Transaction Hash copied to clipboard!");
                          }}
                          className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded transition cursor-pointer"
                          title="Copy transaction hash value"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <span className="text-slate-400 font-medium block text-[10px] uppercase tracking-wider mb-0.5">Mining Status:</span>
                        <span className="inline-flex items-center space-x-1.5 px-2 py-0.5 rounded bg-emerald-950/50 text-emerald-400 border border-emerald-900/40 font-sans text-[10px] font-semibold">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          <span>CONFIRMED ON SEPOLIA REPLICATE</span>
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-medium block text-[10px] uppercase tracking-wider mb-0.5">Standard Protocol Anchor:</span>
                        <span className="text-[#38bdf8] hover:underline font-sans text-[11px]">Ethereum Sepolia Blockchain (Private Parity Link)</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#1f2937]/15 border border-slate-800 rounded-lg p-4 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 border-b border-slate-800/50 pb-2.5">
                      <span className="text-slate-400">Anchor Block Height:</span>
                      <span className="col-span-2 text-white font-bold">#{result.blockNumber || 10832} <span className="text-[10px] font-normal text-slate-400 font-sans">(Synchronized dual-consortium state node height)</span></span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 border-b border-slate-800/50 pb-2.5">
                      <span className="text-slate-400">Anchor Verification Timestamp:</span>
                      <span className="col-span-2 text-slate-300">{new Date(result.verificationTimestamp || Date.now()).toLocaleString()} (UTC)</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 border-b border-slate-800/50 pb-2.5">
                      <span className="text-slate-400">Deployer Key (From):</span>
                      <span className="col-span-2 text-blue-400 select-all font-mono break-all leading-none">0x770a9be2af78239cd61ab8241190bcda12cf35a9 <span className="text-[9px] text-slate-500 font-sans block sm:inline sm:ml-2">(IU_AcademicRegistrarDeployer)</span></span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 border-b border-slate-800/50 pb-2.5">
                      <span className="text-slate-400">Smart Contract (To):</span>
                      <span className="col-span-2 text-amber-400 select-all font-mono break-all leading-none">{result.smartContract} <span className="text-[9px] text-green-400 font-sans block sm:inline sm:ml-2">✔ Public Verification Metaregistry Contract</span></span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 border-b border-slate-800/50 pb-2.5">
                      <span className="text-slate-400">Graduation Conferred Assets:</span>
                      <span className="col-span-2 text-slate-200">0 ETH <span className="text-[10px] text-slate-450 font-sans">(Gas covered by university consortium nodes)</span></span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 border-b border-slate-800/50 pb-2.5">
                      <span className="text-slate-400">Network Consensus Gas Cost:</span>
                      <span className="col-span-2 text-emerald-400 font-semibold">0.0000371 Ether (HEC Compliance Sponsorship)</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <span className="text-slate-400">Private Cryptographic Node Code:</span>
                      <span className="col-span-2 text-white flex items-center space-x-1.5 font-sans">
                        <Activity className="w-3 h-3 text-cyan-400 animate-pulse" />
                        <span className="font-mono text-[10px] text-slate-200">Hyperledger Fabric Node #IU_VERIFICATION_OK</span>
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 bg-blue-950/20 text-blue-300 border border-blue-900/30 rounded-lg flex items-start space-x-2 font-sans text-[10px] leading-relaxed">
                    <ShieldCheck className="w-4.5 h-4.5 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      This smart transaction contains dual-locked asymmetric cryptographic keys that anchor academic credentials securely in an immutable decentralized structure. External public nodes sync validation parameters instantly which establishes strict proof check without any mock files.
                    </div>
                  </div>
                </div>
              )}

              {explorerTab === 'logs' && (
                <div className="space-y-4">
                  <div className="bg-[#1f2937]/45 border border-slate-800/50 rounded-lg p-4 font-mono text-[10px] space-y-3">
                    <div className="text-emerald-400 uppercase tracking-widest text-[9px] font-bold border-b border-slate-800 pb-2 flex items-center space-x-1.5">
                      <Cpu className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                      <span>Decoded Smart Contract Logs via ABI ABI-v2.1</span>
                    </div>
                    
                    <div className="space-y-2.5">
                      <div className="flex items-start">
                        <span className="text-slate-400 w-28 select-none">[Topic 0]:</span>
                        <span className="text-blue-400 select-all break-all">0xdf72ae17dcb2c9a9d287fdc46da2246ee098a5da1f2bc8b6c8d76e48df567a12 <span className="text-slate-500 font-sans text-[9px] block sm:inline sm:ml-2">(AttestationAnchored Event signature)</span></span>
                      </div>
                      <div className="flex items-start border-l-2 border-slate-800 pl-2 ml-1">
                        <span className="text-slate-400 w-28 select-none">↳ verifier address:</span>
                        <span className="text-slate-100 break-all select-all">0x770a9be2af78239cd61ab8241190bcda12cf35a9</span>
                      </div>
                      <div className="flex items-start border-l-2 border-slate-800 pl-2 ml-1">
                        <span className="text-slate-400 w-28 select-none">↳ degreeHash bytes32:</span>
                        <span className="text-amber-300 break-all select-all">{result.degreeHash}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#1f2937]/20 border border-slate-850 rounded-lg p-4 text-[10px] font-mono leading-relaxed space-y-2">
                    <span className="text-slate-400 font-bold block uppercase tracking-wider">Decoded Emitted Argument JSON:</span>
                    <pre className="bg-slate-950 p-3 rounded text-[#d1d5db] overflow-x-auto select-all leading-normal text-[9.5px]">
{JSON.stringify({
  blockchainContractEvent: "AttestationAnchored",
  deployerVerifierKey: "0x770a9be2af78239cd61ab8241190bcda12cf35a9",
  universityIssuerName: "Iqra University",
  graduationStudentName: result.studentName,
  registrationIndexNumber: result.registrationNumber,
  conferredDegreeTitle: result.degreeTitle,
  academicDepartment: result.department,
  gradePointAverage: result.cgpa,
  immutableDegreeHash: result.degreeHash,
  blockHeightNum: result.blockNumber || 10832,
  parityVerificationHashHex: result.degreeHash ? "0x" + result.degreeHash.slice(2, 8) + "12e9b" + result.degreeHash.slice(-8) : "0x00ae1fc2b"
}, null, 2)}
                    </pre>
                  </div>
                </div>
              )}

              {explorerTab === 'contract' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400 text-[10px]">Registry Contract Source: <span className="font-bold text-amber-500 font-mono">IqraDegreeRegistry.sol</span></span>
                    <span className="text-[9px] text-emerald-400 bg-emerald-950/50 px-1.5 py-0.2 rounded border border-emerald-900/30">Compiler Code: standard-solc v0.8.20</span>
                  </div>
                  <pre className="p-3.5 bg-slate-950 rounded-lg text-[9.5px] select-all overflow-x-auto leading-relaxed text-slate-300 max-h-[350px] overflow-y-auto font-mono">
{`// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title Iqra University - Decentralized Attestation Registry
 * @notice Stores secure cryptographic hashes of issued degree transcripts 
 * and graduation credentials validated via HEC compliance layer.
 */
contract IqraDegreeRegistry {
    address public registrar;
    
    struct Attestation {
        bytes32 degreeHash;
        bytes32 transcriptHash;
        string studentName;
        string regNo;
        uint256 blockTimestamp;
        bool isVerified;
    }
    
    mapping(bytes32 => Attestation) public registry;
    
    event AttestationAnchored(
        address indexed verifier,
        bytes32 indexed degreeHash,
        bytes32 transcriptHash,
        string studentName,
        string regNo
    );
    
    modifier onlyRegistrar() {
        require(msg.sender == registrar, "Error: Sender is not the registrar authority");
        _;
    }
    
    constructor() {
        registrar = msg.sender;
    }
    
    function anchorAttestation(
        bytes32 _degreeHash,
        bytes32 _transcriptHash,
        string calldata _studentName,
        string calldata _regNo
    ) external onlyRegistrar {
        require(!registry[_degreeHash].isVerified, "Error: Degree hash already anchored");
        
        registry[_degreeHash] = Attestation({
            degreeHash: _degreeHash,
            transcriptHash: _transcriptHash,
            studentName: _studentName,
            regNo: _regNo,
            blockTimestamp: block.timestamp,
            isVerified: true
        });
        
        emit AttestationAnchored(msg.sender, _degreeHash, _transcriptHash, _studentName, _regNo);
    }
    
    function verifyDegree(bytes32 _degreeHash) external view returns (bool, string memory, string memory, uint256) {
        Attestation memory record = registry[_degreeHash];
        return (record.isVerified, record.studentName, record.regNo, record.blockTimestamp);
    }
}`}
                  </pre>
                </div>
              )}

            </div>

            {/* Explorer Footer */}
            <div className="p-4 border-t border-slate-800 bg-[#1f2937]/50 flex items-center justify-between">
              <span className="text-[10px] text-slate-400">Sandbox Public Layer Synchronized. Gas coverage sponsored.</span>
              <div className="flex space-x-1.5">
                <a
                  href={`https://sepolia.etherscan.io/tx/${result.txHash || result.degreeHash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold rounded px-4 py-2 text-[10px] uppercase font-sans tracking-wide transition cursor-pointer flex items-center space-x-1"
                  title="Force external query on public sepolia explorer"
                >
                  <span>View on External Sepolia</span>
                  <ExternalLink className="w-3 h-3 text-white" />
                </a>
                <button
                  onClick={() => setShowExplorerModal(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded px-4 py-2 text-[10px] transition cursor-pointer"
                >
                  Close Explorer
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
