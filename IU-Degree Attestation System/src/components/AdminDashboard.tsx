/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  ListCheck,
  Eye,
  CheckCircle2,
  XCircle,
  FileText,
  CreditCard,
  History,
  Settings as SettingsIcon,
  GraduationCap,
  Users,
  Plus,
  Trash2,
  Edit2,
  Search,
  RefreshCw,
  Info,
  Clock,
  ShieldAlert,
  Download,
  Database,
  Sliders,
  ChevronRight,
  AlertTriangle,
  LayoutDashboard,
  FileCheck,
  Building,
  Settings,
  Mail,
  Smartphone,
  Lock,
  Globe,
  Cpu,
  Workflow
} from "lucide-react";
import { Application, AuditLog, DegreeRecord, SystemSettings } from "../types";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'queue' | 'ocr' | 'payment' | 'degrees' | 'students' | 'verify' | 'logs' | 'settings' | 'blockchain'>('dashboard');

  // Backend States
  const [applications, setApplications] = useState<Application[]>([]);
  const [degrees, setDegrees] = useState<DegreeRecord[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [settings, setSettings] = useState<SystemSettings>({
    universityName: "Iqra University",
    maintenanceMode: false,
    requireMfa: false,
    ethNetwork: "Ethereum Sepolia",
    fabricChannel: "iu-attestation-channel",
    attestationFeeCrypto: "50 USDT",
    attestationFeeManual: "PKR 5,000"
  });

  const [loading, setLoading] = useState(false);

  // Hybrid Ledger states
  const [privateBlocks, setPrivateBlocks] = useState<any[]>([]);
  const [publicBlocks, setPublicBlocks] = useState<any[]>([]);

  // AI Verification Agent states
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<any | null>(null);

  // Search / Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Selection states for Modals
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showReviseModal, setShowReviseModal] = useState(false);
  const [remarksText, setRemarksText] = useState("");

  // Manage Degrees Form State
  const [showDegreeModal, setShowDegreeModal] = useState(false);
  const [editingDegree, setEditingDegree] = useState<DegreeRecord | null>(null);
  const [degName, setDegName] = useState("");
  const [degFather, setDegFather] = useState("");
  const [degTitle, setDegTitle] = useState("Bachelor of Science");
  const [degProg, setDegProg] = useState("Computer Science");
  const [degCGPA, setDegCGPA] = useState("3.42");
  const [degRegNo, setDegRegNo] = useState("");
  const [degRoll, setDegRoll] = useState("");
  const [degYear, setDegYear] = useState("2024");
  const [degCampus, setDegCampus] = useState("Main Campus");

  // OCR Correction input states
  const [corName, setCorName] = useState("");
  const [corFather, setCorFather] = useState("");
  const [corCnic, setCorCnic] = useState("");
  const [corGpa, setCorGpa] = useState("2.50");

  const [sysMsg, setSysMsg] = useState("");

  // Load Data
  const loadAllData = async () => {
    setLoading(true);
    try {
      const [appRes, degRes, logRes, setRes, blockRes] = await Promise.all([
        fetch("/api/applications").then(r => r.json()),
        fetch("/api/degrees").then(r => r.json()),
        fetch("/api/logs").then(r => r.json()),
        fetch("/api/settings").then(r => r.json()),
        fetch("/api/blockchain/blocks").then(r => r.ok ? r.json() : { privateBlocks: [], publicBlocks: [] })
      ]);

      setApplications(appRes);
      setDegrees(degRes);
      setLogs(logRes);
      setSettings(setRes);
      setPrivateBlocks(blockRes.privateBlocks || []);
      setPublicBlocks(blockRes.publicBlocks || []);
    } catch (e) {
      console.error("Error loading administration data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Erase AI Review outcome when application selection context shifts
  useEffect(() => {
    setAiResult(null);
  }, [selectedApp]);

  const clearMsg = () => {
    setTimeout(() => setSysMsg(""), 4000);
  };

  // ── MODULE 2 & 4: Queue approvals ──
  const handleApproveApp = async (appId: string) => {
    try {
      const res = await fetch(`/api/applications/${appId}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Approved" })
      });
      if (res.ok) {
        setSysMsg(`Successfully approved Application ${appId}. SHA-256 and Ethereum Sepolia hash generated.`);
        setSelectedApp(null);
        await loadAllData();
        clearMsg();
      }
    } catch (e) {
      alert("Error approving credential receipt.");
    }
  };

  const handleRejectApp = async (appId: string) => {
    if (!remarksText) {
      alert("Please provide the rejection reason before declining.");
      return;
    }
    try {
      const res = await fetch(`/api/applications/${appId}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Rejected", remarks: remarksText })
      });
      if (res.ok) {
        setSysMsg(`Application ${appId} declined rejection logged.`);
        setShowRejectModal(false);
        setRemarksText("");
        setSelectedApp(null);
        await loadAllData();
        clearMsg();
      }
    } catch (e) {
      alert("Error.");
    }
  };

  const handleReviseApp = async (appId: string) => {
    if (!remarksText) {
      alert("Please detail the revision instructions before dispatching.");
      return;
    }
    try {
      const res = await fetch(`/api/applications/${appId}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Revision Requested", remarks: remarksText })
      });
      if (res.ok) {
        setSysMsg(`Revision notice lodged for application ${appId}.`);
        setShowReviseModal(false);
        setRemarksText("");
        setSelectedApp(null);
        await loadAllData();
        clearMsg();
      }
    } catch (e) {
      alert("Error.");
    }
  };

  // ── MODULE 3: OCR Correct and reprocessing ──
  const handleOcrReprocess = async (appId: string) => {
    try {
      const updatedOcrData = {
        extractedName: corName,
        extractedFatherName: corFather,
        extractedCnic: corCnic,
        extractedGpa: parseFloat(corGpa) || 2.50
      };

      const res = await fetch(`/api/applications/${appId}/ocr-reprocess`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ocrData: updatedOcrData })
      });
      if (res.ok) {
        setSysMsg(`OCR fields corrected manually. Application advanced to ULO Review.`);
        setSelectedApp(null);
        await loadAllData();
        clearMsg();
      }
    } catch (e) {
      alert("Error reprocessing OCR parameters.");
    }
  };

  // ── MODULE 4: Settle cash payments ──
  const handleVerifyPayment = async (appId: string, decision: 'approve' | 'reject') => {
    try {
      const res = await fetch(`/api/applications/${appId}/verify-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision })
      });
      if (res.ok) {
        setSysMsg(`Payment confirmed verified for Application ${appId}.`);
        setSelectedApp(null);
        await loadAllData();
        clearMsg();
      }
    } catch (e) {
      alert("Error.");
    }
  };

  // ── MODULE 7: Manage Degree records ──
  const handleSaveDegree = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      studentName: degName,
      fatherName: degFather,
      degreeTitle: degTitle,
      programName: degProg,
      cgpa: parseFloat(degCGPA) || 3.42,
      regNo: degRegNo,
      rollNo: degRoll,
      passingYear: degYear,
      issueDate: new Date().toLocaleDateString(),
      campus: degCampus
    };

    try {
      let res;
      if (editingDegree) {
        res = await fetch(`/api/degrees/${editingDegree.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch("/api/degrees", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        setSysMsg(editingDegree ? "Degree details updated." : "Degree recorded in register.");
        setShowDegreeModal(false);
        setEditingDegree(null);
        // Clear Form
        setDegName(""); setDegFather(""); setDegRegNo(""); setDegRoll("");
        await loadAllData();
        clearMsg();
      }
    } catch (e) {
      alert("Error saving degree to register.");
    }
  };

  const handleDeleteDegree = async (id: string) => {
    if (!confirm("Are you sure you want to delete this degree record?")) return;
    try {
      const res = await fetch(`/api/degrees/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSysMsg("Degree deleted from central ledger.");
        await loadAllData();
        clearMsg();
      }
    } catch (e) {
      alert("Error.");
    }
  };

  // Settings Save
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        setSysMsg("System Settings updated.");
        clearMsg();
      }
    } catch (e) {
      alert("Error.");
    }
  };

  // Simulation of log export (Phase 5)
  const handleExportCSV = (type: string) => {
    let content = "";
    if (type === 'logs') {
      content = "ID,Timestamp,Admin,Action,Module,Details,Result\n" +
        logs.map(l => `"${l.id}","${l.timestamp}","${l.adminEmail}","${l.action}","${l.module}","${l.details}","${l.result}"`).join("\n");
    } else {
      content = "ID,Student,Degree,CGPA,Passing,Status,Hash\n" +
        degrees.map(d => `"${d.id}","${d.studentName}","${d.degreeTitle}","${d.cgpa}","${d.passingYear}","${d.status}","${d.degreeHash || "None"}"`).join("\n");
    }

    const blob = new Blob([content], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `RegistryExport_${type}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  // Filters App list
  const filteredApps = applications.filter(app => {
    const matchesSearch =
      app.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.cnic.includes(searchQuery);

    if (statusFilter === "All") return matchesSearch;
    return matchesSearch && app.status === statusFilter;
  });

  return (
    <div className="flex min-h-[calc(100vh-160px)] bg-slate-50 border-t border-slate-100">
      {/* SIDEBAR NAVIGATION GRID (Phase 5) */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 text-slate-350 shrink-0 flex flex-col justify-between select-none">
        <div className="space-y-6">
          <div className="p-6 flex flex-col items-center border-b border-slate-800">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mb-3">
              <div className="w-8 h-8 border-4 border-slate-900"></div>
            </div>
            <span className="font-bold text-white tracking-wider text-center leading-tight text-sm">
              IQRA UNIVERSITY<br/>
              <span className="text-[10px] text-slate-400 font-medium tracking-normal">ATTESTATION SYSTEM</span>
            </span>
          </div>

          <div className="px-4">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest block mb-3 px-2">
              Management
            </span>
            <nav className="space-y-1 text-sm">
              {/* Tab 1 */}
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md transition font-medium cursor-pointer ${
                  activeTab === 'dashboard' ? "bg-slate-800 text-white font-semibold" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <LayoutDashboard className="w-4 h-4 text-slate-450" />
                <span>Dashboard Home</span>
              </button>

              {/* Tab 2 */}
              <button
                onClick={() => setActiveTab('queue')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md transition font-medium cursor-pointer ${
                  activeTab === 'queue' ? "bg-slate-800 text-white font-semibold" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <ListCheck className="w-4 h-4 text-slate-450" />
                  <span>Attestation Queue</span>
                </div>
                {applications.filter(a => a.status === 'ULO Review' || a.status === 'Final Approval').length > 0 && (
                  <span className="text-[10px] bg-slate-700 text-white px-1.5 py-0.2 rounded-full font-bold">
                    {applications.filter(a => a.status === 'ULO Review' || a.status === 'Final Approval').length}
                  </span>
                )}
              </button>

              {/* Tab 3 */}
              <button
                onClick={() => setActiveTab('ocr')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md transition font-medium cursor-pointer ${
                  activeTab === 'ocr' ? "bg-slate-800 text-white font-semibold" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <ShieldAlert className="w-4 h-4 text-slate-450" />
                  <span>OCR Exceptions</span>
                </div>
                {applications.filter(a => a.status === 'OCR Exception').length > 0 && (
                  <span className="text-[10px] bg-rose-500/10 text-rose-400 font-bold border border-rose-500/20 px-1.5 rounded-full">
                    {applications.filter(a => a.status === 'OCR Exception').length}
                  </span>
                )}
              </button>

              {/* Tab 4 */}
              <button
                onClick={() => { setActiveTab('payment'); }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md transition font-medium cursor-pointer ${
                  activeTab === 'payment' ? "bg-slate-800 text-white font-semibold" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <CreditCard className="w-4 h-4 text-slate-450" />
                  <span>Payment Clearings</span>
                </div>
                {applications.filter(a => a.payment.status === 'Pending').length > 0 && (
                  <span className="text-[10px] bg-amber-500/15 text-amber-400 border border-amber-500/20 px-1.5 rounded-full">
                    {applications.filter(a => a.payment.status === 'Pending').length}
                  </span>
                )}
              </button>

              <div className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mt-6 mb-3 px-2">
                Active ledger
              </div>

              {/* Tab Blockchain Explorer */}
              <button
                type="button"
                onClick={() => { setActiveTab('blockchain'); }}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md transition font-medium cursor-pointer ${
                  activeTab === 'blockchain' ? "bg-slate-800 text-white font-semibold" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Cpu className="w-4 h-4 text-cyan-400" />
                <span>Hybrid Chain Explorer</span>
              </button>

              {/* Tab 5 */}
              <button
                type="button"
                onClick={() => { setActiveTab('degrees'); }}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md transition font-medium cursor-pointer ${
                  activeTab === 'degrees' ? "bg-slate-800 text-white font-semibold" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Database className="w-4 h-4 text-slate-450" />
                <span>Degree Registry</span>
              </button>

              {/* Tab 6 */}
              <button
                onClick={() => { setActiveTab('students'); }}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md transition font-medium cursor-pointer ${
                  activeTab === 'students' ? "bg-slate-800 text-white font-semibold" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Users className="w-4 h-4 text-slate-450" />
                <span>Student Management</span>
              </button>

              {/* Tab 7 */}
              <button
                onClick={() => { setActiveTab('verify'); }}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md transition font-medium cursor-pointer ${
                  activeTab === 'verify' ? "bg-slate-800 text-white font-semibold" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <History className="w-4 h-4 text-slate-450" />
                <span>Verification History</span>
              </button>

              {/* Tab 8 */}
              <button
                onClick={() => { setActiveTab('logs'); }}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md transition font-medium cursor-pointer ${
                  activeTab === 'logs' ? "bg-slate-800 text-white font-semibold" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <FileText className="w-4 h-4 text-slate-450" />
                <span>Activity Audit Logs</span>
              </button>

              {/* Tab 9 */}
              <button
                onClick={() => { setActiveTab('settings'); }}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md transition font-medium cursor-pointer ${
                  activeTab === 'settings' ? "bg-slate-800 text-white font-semibold" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Sliders className="w-4 h-4 text-slate-450" />
                <span>System Settings</span>
              </button>
            </nav>
          </div>
        </div>

        <div className="p-4 bg-slate-950 border-t border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center text-xs font-semibold text-white">
              AD
            </div>
            <div className="flex-1 truncate text-xs">
              <p className="text-white font-medium">Administrator</p>
              <p className="text-slate-500 text-[10px]">admin@iqra.edu.pk</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTAINER WORKSPACE */}
      <main className="flex-1 p-8 overflow-y-auto">
        {/* System Messages Banner */}
        {sysMsg && (
          <div className="bg-emerald-500 border border-emerald-600 text-white p-3 rounded-lg mb-6 text-xs font-semibold shadow-xs animate-fade-in flex items-center space-x-2">
            <span>✓</span>
            <span>{sysMsg}</span>
          </div>
        )}

        {/* TAB 1: OVERVIEW DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">Admin Overview Panel</h2>
                <p className="text-xs text-slate-500">Live indicators, ledger stats, and tracking widgets.</p>
              </div>
            </div>

            {/* Stats grid cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-3xs flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-navy font-mono">{applications.length + 42}</div>
                  <div className="text-[11px] text-slate-400 uppercase font-semibold mt-1">Total Student Requests</div>
                </div>
                <div className="w-10 h-10 bg-navy-light text-navy rounded-lg flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5 text-navy" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-3xs flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-amber-600 font-mono">
                    {applications.filter(a => a.status !== 'Approved' && a.status !== 'Rejected').length}
                  </div>
                  <div className="text-[11px] text-slate-400 uppercase font-semibold mt-1">Pending Queue</div>
                </div>
                <div className="w-10 h-10 bg-amber-50 text-amber-600 border border-amber-100 rounded-lg flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-3xs flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-emerald-600 font-mono">
                    {applications.filter(a => a.status === 'Approved').length}
                  </div>
                  <div className="text-[11px] text-slate-400 uppercase font-semibold mt-1">On-Chain Approved</div>
                </div>
                <div className="w-10 h-10 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-lg flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-3xs flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-rose-600 font-mono">
                    {applications.filter(a => a.status === 'Rejected').length}
                  </div>
                  <div className="text-[11px] text-slate-400 uppercase font-semibold mt-1">Rejected Handlings</div>
                </div>
                <div className="w-10 h-10 bg-rose-50 text-rose-600 border border-rose-100 rounded-lg flex items-center justify-center shrink-0">
                  <XCircle className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Overview Double layout panels */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recent Actions */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-3xs lg:col-span-2">
                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-450 block mb-5">
                  Recent Attestation Activity Logs
                </span>
                <div className="space-y-4">
                  {applications.slice(0, 4).map((app, i) => (
                    <div key={app.id} className="flex justify-between items-start text-xs border-b border-slate-100 pb-3 last:border-none last:pb-0">
                      <div className="flex space-x-3 items-start">
                        <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4 text-slate-500" />
                        </div>
                        <div>
                          <span className="font-bold block text-slate-800">{app.studentName}</span>
                          <span className="text-[10px] text-slate-450 block mt-0.5">Application {app.id} · status transitioned to <b>{app.status}</b></span>
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono shrink-0">{new Date(app.updatedAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions Panel */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-3xs lg:col-span-1">
                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-450 block mb-5">
                  Quick Desk Operations
                </span>
                <div className="space-y-2.5">
                  <button
                    onClick={() => setActiveTab('queue')}
                    className="w-full text-left bg-slate-50 hover:bg-slate-100 p-3 rounded-lg border border-slate-200 font-medium text-xs flex justify-between items-center group transition cursor-pointer"
                  >
                    <span>Inspect Review Queue</span>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-navy group-hover:translate-x-0.5 transition" />
                  </button>

                  <button
                    onClick={() => setActiveTab('ocr')}
                    className="w-full text-left bg-slate-50 hover:bg-slate-100 p-3 rounded-lg border border-slate-200 font-medium text-xs flex justify-between items-center group transition cursor-pointer"
                  >
                    <span>Check OCR Exceptions</span>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-navy group-hover:translate-x-0.5 transition" />
                  </button>

                  <button
                    onClick={() => setActiveTab('degrees')}
                    className="w-full text-left bg-slate-50 hover:bg-slate-100 p-3 rounded-lg border border-slate-200 font-medium text-xs flex justify-between items-center group transition cursor-pointer"
                  >
                    <span>Central Degree Registers</span>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-navy group-hover:translate-x-0.5 transition" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ATTESTATION QUEUE */}
        {activeTab === 'queue' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-930">Attestation Processing List</h2>
                <p className="text-xs text-slate-500">Manual cross check, approvals, corrections and revisions workspace.</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <input
                  type="text"
                  placeholder="Filter name, CNIC, request id..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-white border border-slate-200 rounded-md px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-navy"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-white border border-slate-200 rounded-md px-3 py-2 text-xs font-semibold focus:outline-none focus:border-navy"
                >
                  <option value="All">All statuses</option>
                  <option value="ULO Review">ULO Review</option>
                  <option value="Final Approval">Final Approval</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Revision Requested">Revision Requested</option>
                </select>
              </div>
            </div>

            {/* Applications Table list */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-3xs overflow-hidden">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-[10px] text-slate-500 tracking-wider">
                    <th className="p-4 text-left">Applicant</th>
                    <th className="p-4 text-left">Major / Department</th>
                    <th className="p-4 text-left">CGPA</th>
                    <th className="p-4 text-left">Payment Status</th>
                    <th className="p-4 text-left">Maturity Status</th>
                    <th className="p-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredApps.filter(a => a.status !== 'OCR Exception').length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        No applications found in attestation list matching inputs.
                      </td>
                    </tr>
                  ) : (
                    filteredApps.filter(a => a.status !== 'OCR Exception').map((app) => (
                      <tr key={app.id} className="hover:bg-slate-50 transition">
                        <td className="p-4">
                          <div className="font-semibold text-slate-800 text-[13px]">{app.studentName}</div>
                          <span className="text-[10px] font-mono text-slate-400 font-bold block mt-0.5">{app.id}</span>
                        </td>
                        <td className="p-4">
                          <span className="font-medium text-slate-800 block text-[12px]">{app.ocrData?.extractedDegree || "N/A"}</span>
                          <span className="text-[10px] text-slate-450 mt-0.5 block">{app.ocrData?.extractedCampus || "N/A"}</span>
                        </td>
                        <td className="p-4 font-mono font-medium text-slate-850">
                          {app.ocrData?.extractedGpa ? `${app.ocrData.extractedGpa} / 4.0` : "N/A"}
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                            app.payment.status === 'Verified'
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}>
                            {app.payment.status}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                            app.status === 'Approved'
                              ? "bg-emerald-100 text-emerald-800 font-semibold"
                              : app.status === 'Rejected'
                              ? "bg-rose-100 text-rose-800 font-semibold"
                              : "bg-purple-100 text-purple-800 font-bold"
                          }`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => { setSelectedApp(app); }}
                            className="bg-navy hover:bg-navy-dark text-gold text-[11px] font-semibold py-1.5 px-3 rounded-md transition shadow-2xs cursor-pointer"
                          >
                            Inspect Dossier
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Document Review overlay Modal */}
            {selectedApp && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
                <div className="bg-white max-w-2xl w-full rounded-2xl overflow-hidden shadow-xl border border-slate-200 max-h-[90vh] flex flex-col animate-scale-in">
                  <div className="bg-navy p-5 text-white flex justify-between items-center">
                    <div className="flex items-center space-x-2.5">
                      <FileCheck className="w-5 h-5 text-gold" />
                      <div>
                        <h3 className="font-bold text-sm tracking-tight">Audit Checklist Dossier</h3>
                        <span className="text-[10px] font-mono text-gold-light mt-0.5 block">{selectedApp.id} · Student: {selectedApp.studentName}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedApp(null)}
                      className="text-white hover:text-rose-500 font-semibold text-xs cursor-pointer"
                    >
                      Close
                    </button>
                  </div>

                  <div className="p-6 overflow-y-auto space-y-6 text-xs flex-1">
                    {/* Ident details */}
                    <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 border border-slate-250 rounded-xl font-medium leading-relaxed">
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase tracking-wider font-semibold">Student full Name</span>
                        <span className="text-slate-900 text-sm">{selectedApp.studentName}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase tracking-wider font-semibold">National ID CNIC</span>
                        <span className="text-slate-900 text-sm font-mono">{selectedApp.cnic}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase tracking-wider font-semibold">Registered Email Address</span>
                        <span className="text-slate-800">{selectedApp.email}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase tracking-wider font-semibold">Extracted Graduation Degree</span>
                        <span className="text-slate-800 font-bold">{selectedApp.ocrData?.extractedDegree || "TBD"}</span>
                      </div>
                    </div>

                    {/* Files inspection */}
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-3.5">Verify File Scan Legitimacy</span>
                      <div className="space-y-2 font-medium">
                        <div className="flex justify-between items-center p-2.5 bg-slate-50 border border-slate-205/60 rounded-md">
                          <span>CNIC Front-Back layers verification scans</span>
                          <button onClick={() => alert("Simulating document visual verification check.")} className="text-navy font-semibold text-[11px] flex items-center space-x-1 hover:underline">
                            <Eye className="w-3.5 h-3.5" />
                            <span>Verify Dossiers</span>
                          </button>
                        </div>
                        <div className="flex justify-between items-center p-2.5 bg-slate-50 border border-slate-205/60 rounded-md">
                          <span>Central Transcript Academic Copy</span>
                          <button onClick={() => alert("Simulating document visual verification check.")} className="text-navy font-semibold text-[11px] flex items-center space-x-1 hover:underline">
                            <Eye className="w-3.5 h-3.5" />
                            <span>Verify Dossiers</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* AI Verification Assistant (AI Agent Layer) Component Section */}
                    {selectedApp.status !== 'Approved' && selectedApp.status !== 'Rejected' && (
                      <div className="bg-slate-50 border border-slate-250 rounded-xl p-4 space-y-3 shadow-3xs">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center space-x-2">
                            <div className="w-5 h-5 bg-navy rounded-full flex items-center justify-center text-[10px] text-gold font-bold">
                              AI
                            </div>
                            <span className="font-bold text-slate-850 uppercase tracking-wider text-[10px]">AI Verification Assistant</span>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                setAiLoading(true);
                                setAiResult(null);
                                const res = await fetch(`/api/applications/${selectedApp.id}/ai-review`, { method: "POST" });
                                if (res.ok) {
                                  const data = await res.json();
                                  setAiResult(data);
                                } else {
                                  alert("AI Verification Assistant model was unable to complete the audit checking.");
                                }
                              } catch(e) {
                                console.error(e);
                              } finally {
                                setAiLoading(false);
                              }
                            }}
                            disabled={aiLoading}
                            className="bg-navy hover:bg-slate-905 text-gold text-[10px] px-2.5 py-1.5 rounded-lg font-bold cursor-pointer disabled:opacity-50"
                          >
                            {aiLoading ? "Executing Checks..." : "Trigger AI Agent Review"}
                          </button>
                        </div>

                        {aiResult ? (
                          <div className="animate-scale-in space-y-2.5 bg-white p-3 border border-slate-200 rounded-lg">
                            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                              <span className="text-[10px] font-bold text-slate-500">
                                RECOMMENDATION: 
                                <span className={`ml-1.5 px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                                  aiResult.recommendation === 'Approve' ? 'bg-emerald-100 text-emerald-850' :
                                  aiResult.recommendation === 'Request Revision' ? 'bg-amber-105 text-amber-850' : 
                                  'bg-rose-100 text-rose-850'
                                }`}>
                                  {aiResult.recommendation}
                                </span>
                              </span>
                              <span className="text-[9px] font-bold text-slate-400 font-mono">
                                CONFIDENCE: {(aiResult.confidenceScore * 100).toFixed(0)}%
                              </span>
                            </div>

                            <p className="text-slate-650 leading-relaxed font-semibold italic text-[11px]">
                              "{aiResult.auditComments}"
                            </p>

                            <div className="grid grid-cols-3 gap-2 text-center text-[10px] pt-1 font-mono">
                              <div className={`p-1.5 rounded-lg border leading-tight ${aiResult.checklistEvaluation?.identityMatches ? 'bg-emerald-50/50 border-emerald-150 text-emerald-850' : 'bg-red-50/50 border-red-150 text-red-850'}`}>
                                <span className="block font-bold mb-0.5">Identity Match</span>
                                <span className="text-[9px] font-semibold">{aiResult.checklistEvaluation?.identityMatches ? 'Verified ✓' : 'Failed ✗'}</span>
                              </div>
                              <div className={`p-1.5 rounded-lg border leading-tight ${aiResult.checklistEvaluation?.eligibleGPA ? 'bg-emerald-50/50 border-emerald-150 text-emerald-850' : 'bg-red-50/50 border-red-150 text-red-850'}`}>
                                <span className="block font-bold mb-0.5">Qualifying GPA</span>
                                <span className="text-[9px] font-semibold">{aiResult.checklistEvaluation?.eligibleGPA ? 'Eligible ✓' : 'Deficient ✗'}</span>
                              </div>
                              <div className={`p-1.5 rounded-lg border leading-tight ${aiResult.checklistEvaluation?.academicStandingMatch ? 'bg-emerald-50/50 border-emerald-150 text-emerald-850' : 'bg-red-50/50 border-red-150 text-red-850'}`}>
                                <span className="block font-bold mb-0.5">HEC Standing</span>
                                <span className="text-[9px] font-semibold">{aiResult.checklistEvaluation?.academicStandingMatch ? 'Compliant ✓' : 'Exception ✗'}</span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <p className="text-[10px] text-slate-400 italic">
                            Click "Trigger AI Agent Review" to run deep-dossier machine checking on CNIC, GPA criteria and transcript integrity rules.
                          </p>
                        )}
                         {/* Actions panel replaced with Read-Only Autonomous AI Agent Monitor */}
                    <div className="border-t border-slate-200 pt-5 space-y-3 font-sans">
                      <div className="flex items-center space-x-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        <Lock className="w-3.5 h-3.5 text-slate-450 shrink-0" />
                        <span>🔒 Read-Only AI Attestation Console</span>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-normal">
                        All compliance screening, transcript verification, and blockchain anchoring decisions are executed autonomously by the multi-agent AI system. Administrative users have view-only monitoring permission.
                      </p>
                      
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-3">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Active Agent Diagnostics</span>
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-slate-650">Pipeline Routing Status:</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            selectedApp.status === "Approved" ? "bg-emerald-50 text-emerald-700 border border-emerald-250/35" :
                            selectedApp.status === "Rejected" ? "bg-rose-50 text-rose-700 border border-rose-250/35" :
                            "bg-cyan-50 text-cyan-700 border border-cyan-250/35 animate-pulse"
                          }`}>
                            {selectedApp.status}
                          </span>
                        </div>
                        {selectedApp.status !== "Approved" && selectedApp.status !== "Rejected" && (
                          <div className="flex items-center space-x-2 text-[10px] font-mono text-cyan-600 bg-cyan-50/50 p-2.5 rounded-lg border border-cyan-100/40">
                            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping shrink-0"></span>
                            <span>Agent pipeline actively running. Pulling telemetry logs...</span>
                          </div>
                        )}
                        {selectedApp.degreeHash && (
                          <div className="bg-white p-2.5 rounded border border-slate-150 font-mono text-[9px] text-slate-500 space-y-1 select-all">
                            <span className="text-[8px] font-bold uppercase tracking-widest text-slate-400 block">Ledger Verification Anchor</span>
                            <span className="text-slate-700 font-bold block">{selectedApp.degreeHash}</span>
                          </div>
                        )}
                      </div>
                    </div>                   </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Rejection / Revision modal helper */}
            {(showRejectModal || showReviseModal) && selectedApp && (
              <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-55 animate-fade-in">
                <div className="bg-white max-w-md w-full rounded-2xl p-6 shadow-xl border border-slate-200 text-xs">
                  <h4 className="font-bold text-slate-900 text-sm mb-2 uppercase tracking-wide">
                    {showRejectModal ? "Decline / Reject Reason" : "Lodge Revision Requirements"}
                  </h4>
                  <p className="text-slate-500 mb-4 font-medium">Please detail the reasons or checklist elements required of the student.</p>
                  <textarea
                    value={remarksText}
                    onChange={(e) => setRemarksText(e.target.value)}
                    placeholder={showRejectModal ? "Student failed validation GPA minimum check..." : "Clarifier CNIC Front upload scan is blurry, please provide clean..."}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs focus:outline-none focus:border-navy h-24 resize-none"
                  />
                  <div className="flex space-x-2 mt-4 text-xs font-semibold">
                    <button
                      onClick={() => { setShowRejectModal(false); setShowReviseModal(false); setRemarksText(""); }}
                      className="flex-1 border border-slate-200 text-slate-600 py-2.5 rounded-lg hover:bg-slate-50 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    {showRejectModal ? (
                      <button
                        onClick={() => handleRejectApp(selectedApp.id)}
                        className="flex-1 bg-rose-600 hover:bg-rose-700 text-white py-2.5 rounded-lg transition shadow-xs cursor-pointer"
                      >
                        Confirm Rejection
                      </button>
                    ) : (
                      <button
                        onClick={() => handleReviseApp(selectedApp.id)}
                        className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2.5 rounded-lg transition shadow-xs cursor-pointer"
                      >
                        Lodge Notice
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: OCR EXCEPTIONS (PHASE 5) */}
        {activeTab === 'ocr' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-950">Intelligent OCR Exception Center</h2>
              <p className="text-xs text-slate-500">Correct manually and reprocess failed OCR matching applications.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Exceptions list */}
              <div className="lg:col-span-1 bg-white border border-slate-200 rounded-xl p-4 shadow-3xs space-y-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">Flagged Exceptions Queue</span>
                <div className="space-y-2 text-xs font-medium">
                  {applications.filter(a => a.status === 'OCR Exception').length === 0 ? (
                    <div className="text-slate-450 p-6 text-center">✓ 0 manual OCR anomalies reported today.</div>
                  ) : (
                    applications.filter(a => a.status === 'OCR Exception').map((app) => (
                      <button
                        key={app.id}
                        onClick={() => {
                          setSelectedApp(app);
                          setCorName(app.ocrData?.extractedName || "");
                          setCorFather(app.ocrData?.extractedFatherName || "");
                          setCorCnic(app.ocrData?.extractedCnic || "");
                          setCorGpa(app.ocrData?.extractedGpa?.toString() || "3.0");
                        }}
                        className={`w-full text-left p-3.5 border rounded-xl transition ${
                          selectedApp?.id === app.id
                            ? "border-rose-400 bg-rose-50/15"
                            : "border-slate-200 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-semibold block truncate text-slate-800">{app.studentName}</span>
                          <span className="text-[9px] bg-red-100 text-red-700 px-1 py-0.2 rounded font-mono font-bold font-semibold shrink-0">Exception</span>
                        </div>
                        <span className="font-mono text-[9px] text-slate-400 mt-1 block">{app.id}</span>
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Correction Panel */}
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-3xs">
                {selectedApp && selectedApp.status === "OCR Exception" ? (
                  <div className="space-y-5">
                    <div className="flex justify-between items-start border-b border-slate-100 pb-3 mb-2">
                      <div>
                        <h3 className="font-bold text-slate-800 text-sm">Review Corrections: {selectedApp.id}</h3>
                        <span className="text-[10px] block text-slate-400 font-medium">Student Name: {selectedApp.studentName}</span>
                      </div>
                      <span className="text-rose-500 bg-rose-50 border border-rose-100 font-semibold px-2 py-0.5 rounded text-[10px]">
                        Exceptions Flagged: {selectedApp.ocrExceptions.length}
                      </span>
                    </div>

                    {/* Exceptions list details display */}
                    <div className="bg-rose-50/50 text-rose-700 p-3 mt-2 rounded border border-rose-100 leading-normal text-xs space-y-1">
                      {selectedApp.ocrExceptions.map((ex, i) => (
                        <div key={i} className="flex items-start space-x-1.5">
                          <span>•</span>
                          <span>{ex}</span>
                        </div>
                      ))}
                    </div>

                    {/* Correction forms */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                      <div>
                        <label className="block text-slate-600 mb-1.5 font-semibold">Corrected Name</label>
                        <input
                          type="text"
                          value={corName}
                          onChange={(e) => setCorName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 focus:outline-none focus:border-navy transition"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 mb-1.5 font-semibold">Corrected Father Name</label>
                        <input
                          type="text"
                          value={corFather}
                          onChange={(e) => setCorFather(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 focus:outline-none focus:border-navy"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 mb-1.5 font-semibold">Corrected CNIC Registered</label>
                        <input
                          type="text"
                          value={corCnic}
                          onChange={(e) => setCorCnic(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 focus:outline-none focus:border-navy font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 mb-1.5 font-semibold">Corrected Cumulative GPA</label>
                        <input
                          type="text"
                          value={corGpa}
                          onChange={(e) => setCorGpa(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 focus:outline-none focus:border-navy font-mono"
                        />
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-5 text-right">
                      <button
                        onClick={() => handleOcrReprocess(selectedApp.id)}
                        className="bg-navy hover:bg-navy-dark text-gold font-bold py-2 px-5 rounded-lg shadow-sm text-xs cursor-pointer transition"
                      >
                        Reprocess OCR manually
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-12 text-center text-slate-400">
                    <Info className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <span className="text-xs">Select an application from left exceptions queue to configure corrections manually.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PAYMENT VERIFICATION */}
        {activeTab === 'payment' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-950">Payment Verification Registers</h2>
              <p className="text-xs text-slate-500">Crosscheck manual bank challenger receipts and settle payment entries.</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl shadow-3xs overflow-hidden">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-[10px] text-slate-500 tracking-wider">
                    <th className="p-4 text-left">Applicant</th>
                    <th className="p-4 text-left">Method</th>
                    <th className="p-4 text-left">Reference Details</th>
                    <th className="p-4 text-left">Fee Settle Amount</th>
                    <th className="p-4 text-left">Payment Status</th>
                    <th className="p-4 text-center">Remittance Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {applications.filter(a => a.payment.method === 'Manual' || a.payment.status === 'Pending').length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        No payments listed in clearings register.
                      </td>
                    </tr>
                  ) : (
                    applications.filter(a => a.payment.method === 'Manual' || a.payment.status === 'Pending').map((app) => (
                      <tr key={app.id} className="hover:bg-slate-50 transition">
                        <td className="p-4">
                          <div className="font-semibold text-slate-800 text-[13px]">{app.studentName}</div>
                          <span className="text-[10px] font-mono text-slate-400 block mt-0.5">{app.id}</span>
                        </td>
                        <td className="p-4">
                          <span className="font-medium text-slate-800 block text-xs capitalize">{app.payment.method}</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">{app.payment.network || "HBL Bank Ltd"}</span>
                        </td>
                        <td className="p-4 font-mono text-[11px] text-slate-700">
                          {app.payment.txHash || app.payment.bankRef || "N/A"}
                        </td>
                        <td className="p-4 font-bold text-slate-800">
                          {app.payment.amount}
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                            app.payment.status === 'Verified'
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : app.payment.status === 'Rejected'
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}>
                            {app.payment.status}
                          </span>
                        </td>
                        <td className="p-4 space-x-1 justify-center flex">
                          {app.payment.status === 'Pending' ? (
                            <>
                              <button
                                onClick={() => handleVerifyPayment(app.id, 'approve')}
                                className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-1 px-2.5 rounded-md text-[11px] cursor-pointer shadow-3xs transition"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleVerifyPayment(app.id, 'reject')}
                                className="bg-rose-500 hover:bg-rose-600 text-white font-bold py-1 px-2.5 rounded-md text-[11px] cursor-pointer shadow-3xs transition"
                              >
                                Reject
                              </button>
                            </>
                          ) : (
                            <span className="text-slate-400 font-medium">Clear ✓</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: CENTRAL DEGREE REGISTRY */}
        {activeTab === 'degrees' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-950">Central Degree Registers</h2>
                <p className="text-xs text-slate-500">Record, examine, and modify degree profiles inside state ledger system.</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleExportCSV('degrees')}
                  className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-3.5 py-2 text-xs font-semibold rounded-md flex items-center space-x-1 shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download CSV Log</span>
                </button>
                <button
                  onClick={() => { setEditingDegree(null); setShowDegreeModal(true); }}
                  className="bg-navy hover:bg-navy-dark text-gold text-xs font-semibold rounded-md py-2 px-4 shadow-sm transition flex items-center space-x-1.5"
                >
                  <Plus className="w-4 h-4 shrink-0" />
                  <span>Add Degree Profile</span>
                </button>
              </div>
            </div>

            {/* Degrees Registry Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-3xs overflow-hidden">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-[10px] text-slate-500 tracking-wider">
                    <th className="p-4 text-left">Reg No / Roll No</th>
                    <th className="p-4 text-left">Student particulars</th>
                    <th className="p-4 text-left">Degree program</th>
                    <th className="p-4 text-left">Issue particulars</th>
                    <th className="p-4 text-left">Cumulative CGPA</th>
                    <th className="p-4 text-center">Settings action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {degrees.map((deg) => (
                    <tr key={deg.id} className="hover:bg-slate-50 transition">
                      <td className="p-4">
                        <span className="font-mono text-xs text-slate-800 font-semibold block">{deg.regNo}</span>
                        <span className="font-mono text-[10px] text-slate-450 block mt-0.5">Roll: {deg.rollNo}</span>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-850 text-sm">{deg.studentName}</div>
                        <span className="text-[10px] text-slate-400 block mt-0.5">Father: {deg.fatherName}</span>
                      </td>
                      <td className="p-4">
                        <span className="font-medium text-slate-800 block text-xs">{deg.degreeTitle}</span>
                        <span className="text-[10px] text-slate-450 block mt-0.5">{deg.programName}</span>
                      </td>
                      <td className="p-4 text-slate-600 font-medium">
                        <div>{deg.issueDate}</div>
                        <span className="text-[9px] text-slate-400 block">{deg.campus}</span>
                      </td>
                      <td className="p-4 font-mono font-medium text-slate-800">
                        {deg.cgpa.toFixed(2)} / 4.0
                      </td>
                      <td className="p-4 text-center space-x-2">
                        <button
                          onClick={() => {
                            setEditingDegree(deg);
                            setDegName(deg.studentName);
                            setDegFather(deg.fatherName);
                            setDegTitle(deg.degreeTitle);
                            setDegProg(deg.programName);
                            setDegCGPA(deg.cgpa.toString());
                            setDegRegNo(deg.regNo);
                            setDegRoll(deg.rollNo);
                            setDegYear(deg.passingYear);
                            setDegCampus(deg.campus);
                            setShowDegreeModal(true);
                          }}
                          className="text-navy hover:text-navy-dark inline-block"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteDegree(deg.id)}
                          className="text-rose-650 hover:text-rose-700 inline-block cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Save degree profile modal */}
            {showDegreeModal && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                <div className="bg-white max-w-lg w-full rounded-2xl overflow-hidden shadow-xl border border-slate-200">
                  <div className="bg-navy p-5 text-gold font-bold text-sm tracking-tight flex justify-between items-center text-white">
                    <span>{editingDegree ? "Modify Registered Degree details" : "Register New Degree Record"}</span>
                    <button onClick={() => { setShowDegreeModal(false); setEditingDegree(null); }} className="text-white hover:text-rose-500 font-bold cursor-pointer">Close</button>
                  </div>

                  <form onSubmit={handleSaveDegree} className="p-6 space-y-4 text-xs font-semibold">
                    <div className="grid grid-cols-2 gap-3.5">
                      <div>
                        <label className="block mb-1.5 font-semibold text-slate-600">Student full Name</label>
                        <input
                          type="text"
                          value={degName}
                          onChange={(e) => setDegName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 focus:outline-none focus:border-navy font-medium"
                          required
                        />
                      </div>
                      <div>
                        <label className="block mb-1.5 font-semibold text-slate-600">Father's Name</label>
                        <input
                          type="text"
                          value={degFather}
                          onChange={(e) => setDegFather(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 focus:outline-none focus:border-navy"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3.5">
                      <div>
                        <label className="block mb-1.5 font-semibold text-slate-600">Registration Number</label>
                        <input
                          type="text"
                          value={degRegNo}
                          onChange={(e) => setDegRegNo(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 focus:outline-none focus:border-navy font-mono"
                          required
                        />
                      </div>
                      <div>
                        <label className="block mb-1.5 font-semibold text-slate-600">Roll Identifier Number</label>
                        <input
                          type="text"
                          value={degRoll}
                          onChange={(e) => setDegRoll(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 focus:outline-none focus:border-navy font-mono"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3.5">
                      <div>
                        <label className="block mb-1.5 font-semibold text-slate-600">Degree Title Name</label>
                        <input
                          type="text"
                          value={degTitle}
                          onChange={(e) => setDegTitle(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 focus:outline-none focus:border-navy"
                        />
                      </div>
                      <div>
                        <label className="block mb-1.5 font-semibold text-slate-600">Program / Major</label>
                        <input
                          type="text"
                          value={degProg}
                          onChange={(e) => setDegProg(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 focus:outline-none focus:border-navy"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3.5">
                      <div>
                        <label className="block mb-1.5 font-semibold text-slate-600">Cumulative CGPA</label>
                        <input
                          type="text"
                          value={degCGPA}
                          onChange={(e) => setDegCGPA(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 focus:outline-none focus:border-navy"
                        />
                      </div>
                      <div>
                        <label className="block mb-1.5 font-semibold text-slate-600">Passing Year</label>
                        <input
                          type="text"
                          value={degYear}
                          onChange={(e) => setDegYear(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 focus:outline-none focus:border-navy"
                        />
                      </div>
                      <div>
                        <label className="block mb-1.5 font-semibold text-slate-600">Campus Location</label>
                        <input
                          type="text"
                          value={degCampus}
                          onChange={(e) => setDegCampus(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 focus:outline-none focus:border-navy"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-navy text-gold hover:bg-navy-dark hover:text-white py-2 px-4 rounded-lg tracking-wide uppercase transition font-bold text-xs"
                    >
                      Save Degree Record
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: STUDENT MANAGEMENT (PHASE 5) */}
        {activeTab === 'students' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-950">Student Roster Management</h2>
              <p className="text-xs text-slate-500">Trace, check and manage student identifiers verified under registry database.</p>
            </div>

            {/* List Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-3xs overflow-hidden">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-[10px] text-slate-500 tracking-wider">
                    <th className="p-4 text-left">Student details</th>
                    <th className="p-4 text-left">National CNIC</th>
                    <th className="p-4 text-left">Official Email Signature</th>
                    <th className="p-4 text-left">Phone Number</th>
                    <th className="p-4 text-left">Status</th>
                    <th className="p-4 text-center">Settings Block</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-semibold">
                  {applications.slice(0, 6).map((app, i) => (
                    <tr key={i} className="hover:bg-slate-50 transition">
                      <td className="p-4 flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-navy-light text-navy text-xs font-bold flex items-center justify-center">
                          {app.studentName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-slate-800">{app.studentName}</div>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Address: {app.address}</span>
                        </div>
                      </td>
                      <td className="p-4 font-mono text-slate-600">
                        {app.cnic}
                      </td>
                      <td className="p-4 text-slate-800">
                        {app.email}
                      </td>
                      <td className="p-4 font-mono text-slate-700">
                        {app.phone}
                      </td>
                      <td className="p-4">
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold px-2 py-0.5 rounded-full text-[10px]">
                          Active Reg
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => alert(`Locking toggle registered account block for ${app.email}`)}
                          className="bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-650 px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition"
                        >
                          Toggle block
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 7: VERIFICATION HISTORY (PHASE 5) */}
        {activeTab === 'verify' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center column-gap">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-950">Attestation Verification History Logs</h2>
                <p className="text-xs text-slate-500">Log trace of all generated SHA-256 and public verification searches executed.</p>
              </div>
              <button
                onClick={() => handleExportCSV('verification')}
                className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-3.5 py-2 text-xs font-semibold rounded-md flex items-center space-x-1 shadow-2xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export registers array</span>
              </button>
            </div>

            {/* List */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-3xs overflow-hidden">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-[10px] text-slate-500 tracking-wider">
                    <th className="p-4 text-left">Submitting student name</th>
                    <th className="p-4 text-left">Sealed Verification Hash</th>
                    <th className="p-4 text-left">Major title</th>
                    <th className="p-4 text-left">Anchor Time</th>
                    <th className="p-4 text-left">On-Chain Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {applications.filter(a => a.status === "Approved").map((app, i) => (
                    <tr key={i} className="hover:bg-slate-50 transition">
                      <td className="p-4 font-bold text-slate-800">
                        {app.studentName}
                      </td>
                      <td className="p-4 font-mono text-[10px] text-slate-500 tracking-normal break-all max-w-[200px] truncate select-all">
                        {app.degreeHash}
                      </td>
                      <td className="p-4 text-slate-700 font-medium">
                        {app.ocrData?.extractedDegree || "Degree Attestation"}
                      </td>
                      <td className="p-4 font-mono text-slate-450">
                        {app.verifiedAt ? new Date(app.verifiedAt).toLocaleString() : "June 15, 2024"}
                      </td>
                      <td className="p-4">
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full font-bold text-[10px] inline-flex items-center space-x-1">
                          <span className="w-1 h-1 rounded-full bg-emerald-500"></span>
                          <span>Anchor Live</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 8: AUDIT LOGS */}
        {activeTab === 'logs' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-950">Activity Audit Ledger</h2>
                <p className="text-xs text-slate-500">Cryptographically signed logs tracking all administrative acts.</p>
              </div>
              <button
                onClick={() => handleExportCSV('logs')}
                className="bg-white hover:bg-slate-50 border border-slate-100 text-slate-700 px-3.5 py-2 text-xs font-semibold rounded-md flex items-center space-x-1 shadow-2xs shadow-slate-200 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Logs CSV</span>
              </button>
            </div>

            {/* Logs Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-3xs overflow-hidden">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-[10px] text-slate-500 tracking-wider">
                    <th className="p-4 text-left">Administrator Email</th>
                    <th className="p-4 text-left">Action</th>
                    <th className="p-4 text-left">Target Module</th>
                    <th className="p-4 text-left">Description Details</th>
                    <th className="p-4 text-left">IP Address Address</th>
                    <th className="p-4 text-left">Log result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-medium font-mono text-slate-600">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 transition">
                      <td className="p-4 font-bold text-slate-800">
                        {log.adminEmail}
                      </td>
                      <td className="p-4 font-bold text-navy">
                        {log.action}
                      </td>
                      <td className="p-4 text-slate-800 font-semibold uppercase text-[9px] tracking-wide">
                        {log.module}
                      </td>
                      <td className="p-4 text-slate-500 break-words max-w-[240px]">
                        {log.details}
                      </td>
                      <td className="p-4">
                        {log.ipAddress}
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 text-[9px] font-bold rounded ${
                          log.result === 'Success' ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                        }`}>
                          {log.result}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 9: SETTINGS CONFIG (PHASE 5) */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-950">System Settings Panel</h2>
              <p className="text-xs text-slate-500">University, payment, email and secure ledger endpoints configurations.</p>
            </div>

            <form onSubmit={handleSaveSettings} className="bg-white border border-slate-200 rounded-xl p-6 shadow-3xs max-w-2xl space-y-6">
              {/* Sections 1: University */}
              <div className="space-y-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">University registers configuration</span>

                <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
                  <div>
                    <label className="block text-slate-605 mb-1.5 font-semibold">University Name Title</label>
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-slate-400">
                        <Building className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        value={settings.universityName}
                        onChange={(e) => setSettings({ ...settings, universityName: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-md pl-9.5 pr-3 py-2 text-xs focus:outline-none focus:border-navy"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-605 mb-1.5 font-semibold">Attestation Handling fee (Manual)</label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 text-xs focus:outline-none focus:border-navy"
                    />
                  </div>
                </div>
              </div>

              {/* Sections 2: Security */}
              <div className="border-t border-slate-100 pt-5 space-y-4 text-xs font-semibold">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Administrative Security Gates</span>

                <div className="space-y-3">
                  <label className="flex items-center space-x-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.requireMfa}
                      onChange={(e) => setSettings({ ...settings, requireMfa: e.target.checked })}
                      className="rounded text-navy focus:ring-navy block border-slate-300"
                    />
                    <span>Enforce Multi-Factor Authenticator (MFA) on Official logins</span>
                  </label>

                  <label className="flex items-center space-x-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.maintenanceMode}
                      onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                      className="rounded text-navy focus:ring-navy block border-slate-300"
                    />
                    <span>Lock Portal Maintenance Mode (Restricts public submissions)</span>
                  </label>
                </div>
              </div>

              {/* Sections 3: Networks */}
              <div className="border-t border-slate-100 pt-5 space-y-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Decentralized Anchor registers</span>

                <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
                  <div>
                    <label className="block text-slate-605 mb-1.5 font-semibold">Public Ethereum Anchor network</label>
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-slate-400">
                        <Globe className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        value={settings.ethNetwork}
                        onChange={(e) => setSettings({ ...settings, ethNetwork: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-md pl-9.5 pr-3 py-2 text-xs focus:outline-none focus:border-navy font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-605 mb-1.5 font-semibold">Private Hyperledger fabric registers Channel</label>
                    <input
                      type="text"
                      value={settings.fabricChannel}
                      onChange={(e) => setSettings({ ...settings, fabricChannel: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 text-xs focus:outline-none focus:border-navy font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5 text-right">
                <button
                  type="submit"
                  className="bg-navy hover:bg-navy-dark text-gold font-bold py-2.5 px-6 rounded-lg shadow-sm text-xs transition cursor-pointer"
                >
                  Save configuration settings
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 10: HYBRID BLOCKCHAIN LEDGER EXPLORER */}
        {activeTab === 'blockchain' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-slate-900 text-white rounded-2xl p-6 shadow-sm border border-slate-800 relative overflow-hidden">
              <div className="space-y-1 relative z-10">
                <h2 className="text-xl font-bold tracking-tight text-white flex items-center space-x-2">
                  <Workflow className="w-5 h-5 text-gold" />
                  <span>IU Cryptographic Hybrid Blockchain Explorer</span>
                </h2>
                <p className="text-xs text-slate-300">
                  Audits and inspects local private ledger state synchronized real-time to global Ethereum Sepolia anchors.
                </p>
              </div>
              <div className="absolute right-0 top-0 bottom-0 opacity-10 flex items-center pr-6 selection:bg-transparent">
                <Cpu className="w-40 h-40 scale-150" />
              </div>
            </div>

            {/* Blockchain Architecture Header Banner */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-950 border border-slate-800 text-white rounded-xl p-5 space-y-3 relative overflow-hidden shadow-md">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-blue-400 font-mono tracking-wider uppercase">Private Chain (Hyperledger Fabric)</span>
                  <div className="w-5 h-5 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                    <span className="text-[9px] font-bold text-blue-400">Pvt</span>
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-bold font-mono tracking-tight text-white">{privateBlocks.length} <span className="text-xs text-slate-400 font-sans font-medium">Blocks</span></h3>
                  <p className="text-[10px] text-slate-400 leading-relaxed font-semibold">
                    Encodes sensitive records (CNIC, CGPA, Birth Dates) using robust AES-256 block encryption. Guards student sovereignty while confirming compliance.
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 relative overflow-hidden shadow-3xs">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-slate-500 font-mono tracking-wider uppercase">Public Anchor (Ethereum Sepolia)</span>
                  <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                    <span className="text-[9px] font-bold text-emerald-500">Pub</span>
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-bold font-mono tracking-tight text-slate-900">{publicBlocks.length} <span className="text-xs text-slate-500 font-sans font-medium">Blocks</span></h3>
                  <p className="text-[10px] text-slate-500 leading-relaxed font-semibold">
                    Anchors cryptographic SHA-256 matching hashes globally. Promotes complete immutability and instant cross-validation for employer checks.
                  </p>
                </div>
              </div>

              <div className="bg-gradient-to-br from-navy to-slate-900 border border-slate-800 text-white rounded-xl p-5 space-y-3 relative overflow-hidden shadow-sm">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-gold font-mono tracking-wider uppercase">Ledger Sync & Consensus</span>
                  <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                    <span className="text-[9px] font-bold text-emerald-400">Sync</span>
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-bold font-mono tracking-tight text-teal-450 font-sans">Active State</h3>
                  <p className="text-[10px] text-slate-300 leading-relaxed font-semibold">
                    Local multi-signer consensus is active. Verification pipeline hashes automatically bind outbound transactions to Ethereum Sepolia Testnet.
                  </p>
                </div>
              </div>
            </div>

            {/* Dual Ledger List Displays */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-12">
              
              {/* Left Column: Private Hyperledger Fabric ledger */}
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <div className="flex items-center space-x-2">
                    <Cpu className="w-4 h-4 text-blue-600" />
                    <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider">Private Channel (Hyperledger Ledger)</h3>
                  </div>
                  <span className="text-[9px] text-slate-400 font-mono">iu-channels-private-ledger</span>
                </div>

                <div className="space-y-3">
                  {privateBlocks.length === 0 ? (
                    <p className="text-xs text-slate-400 italic font-medium">No private blocks mined yet. Pre-approval anchor pending.</p>
                  ) : (
                    privateBlocks.map((block) => (
                      <div key={block.blockNumber}>
                        <PrivateBlockComponent block={block} />
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Right Column: Public Ethereum Sepolia ledger */}
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <div className="flex items-center space-x-2">
                    <Workflow className="w-4 h-4 text-emerald-600" />
                    <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider">Public Hash Anchor Ledger (Ethereum)</h3>
                  </div>
                  <span className="text-[9px] text-slate-400 font-mono">Sepolia Testnet</span>
                </div>

                <div className="space-y-3">
                  {publicBlocks.length === 0 ? (
                    <p className="text-xs text-slate-400 italic font-medium">No public blocks published yet. Approval hash anchor pending.</p>
                  ) : (
                    publicBlocks.map((block) => (
                      <div key={block.blockNumber}>
                        <PublicBlockComponent block={block} />
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// ── BLOCKCHAIN INTERACTIVE LEDGER SUBCOMPONENTS ──

function PrivateBlockComponent({ block }: { block: any }) {
  const [password, setPassword] = useState("");
  const [decryptedData, setDecryptedData] = useState<any | null>(null);
  const [decrypting, setDecrypting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleDecrypt = async () => {
    setDecrypting(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/blockchain/decrypt-block/${block.blockNumber}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDecryptedData(data.payload);
      } else {
        setErrorMsg(data.error || "Decryption failed. Invalid Master Private key.");
      }
    } catch (e) {
      setErrorMsg("Decryption request connection failed");
    } finally {
      setDecrypting(false);
    }
  };

  return (
    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-3 text-white">
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold font-mono text-blue-400">Block #{block.blockNumber} (Private)</span>
        <span className="text-[10px] text-slate-400 font-mono">{new Date(block.timestamp).toLocaleString()}</span>
      </div>

      <div className="space-y-1 text-[10px] font-mono text-slate-300">
        <div className="truncate"><span className="text-slate-500 font-bold">PREV_HASH:</span> {block.previousHash}</div>
        <div className="truncate"><span className="text-slate-500 font-bold">BLOCK_HASH:</span> {block.hash}</div>
        <div className="truncate"><span className="text-slate-500 font-bold">VALIDATOR_SIG:</span> {block.validatorSignature}</div>
      </div>

      {decryptedData ? (
        <div className="p-3 bg-slate-950 rounded-lg text-[10px] font-mono space-y-1.5 text-emerald-400 border border-emerald-500/20 animate-fade-in relative">
          <div className="font-bold text-[9px] uppercase text-emerald-500 tracking-wider pb-1 mb-1 border-b border-emerald-500/10">Decrypted Student Payload:</div>
          <div className="flex justify-between"><span>Name:</span> <span className="text-white">{decryptedData.studentName}</span></div>
          <div className="flex justify-between"><span>Father:</span> <span className="text-white">{decryptedData.fatherName}</span></div>
          <div className="flex justify-between"><span>CNIC:</span> <span className="text-white">{decryptedData.cnic}</span></div>
          <div className="flex justify-between"><span>DoB:</span> <span className="text-white">{decryptedData.dob}</span></div>
          <div className="flex justify-between"><span>GPA:</span> <span className="text-white">{decryptedData.gpa}</span></div>
          <div className="flex justify-between"><span>Degree:</span> <span className="text-white">{decryptedData.degree}</span></div>
          <div className="flex justify-between"><span>Roll No:</span> <span className="text-white">{decryptedData.rollNo}</span></div>
          <button onClick={() => setDecryptedData(null)} className="absolute top-1 right-2 text-rose-400 hover:text-rose-500 font-bold text-[9px] cursor-pointer">Lock</button>
        </div>
      ) : (
        <div className="space-y-2 pt-1.5 border-t border-slate-800">
          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Decrypt Sensitive Block Payload:</label>
          <div className="flex space-x-1.5">
            <input
              type="password"
              placeholder="Enter Channel Master Decryption Key"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-white px-2.5 py-1.5 rounded-lg flex-1 outline-none font-semibold focus:border-blue-500 text-[10.5px] font-mono"
            />
            <button
              onClick={handleDecrypt}
              disabled={decrypting || !password}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 text-[10px] font-bold rounded-lg cursor-pointer disabled:opacity-40"
            >
              {decrypting ? "..." : "Decrypt"}
            </button>
          </div>
          {errorMsg && <p className="text-[10px] text-rose-400 font-semibold">{errorMsg}</p>}
        </div>
      )}
    </div>
  );
}

function PublicBlockComponent({ block }: { block: any }) {
  const [showEtherscan, setShowEtherscan] = useState(false);

  return (
    <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold font-mono text-emerald-600">Block #{block.blockNumber} (Public)</span>
        <span className="text-[10px] text-slate-400 font-mono">{new Date(block.timestamp).toLocaleString()}</span>
      </div>

      <div className="space-y-1 text-[10px] font-mono text-slate-600 leading-relaxed font-semibold">
        <div className="truncate"><span className="text-slate-450 font-bold">PREV_HASH:</span> {block.previousHash}</div>
        <div className="truncate"><span className="text-slate-450 font-bold">BLOCK_HASH:</span> {block.hash}</div>
        <div className="truncate"><span className="text-slate-450 font-bold">TX_HASH:</span> {block.txHash}</div>
      </div>

      <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
        <span className="text-[9px] bg-slate-50 text-slate-600 px-2 py-0.5 rounded font-bold font-mono shadow-3xs border border-slate-200">
          State: Mined
        </span>
        <button
          onClick={() => setShowEtherscan(true)}
          className="text-emerald-600 text-[10.5px] font-bold hover:underline cursor-pointer"
        >
          Inspect Gas Profile
        </button>
      </div>

      {showEtherscan && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-55 animate-fade-in text-xs leading-relaxed">
          <div className="bg-slate-950 max-w-md w-full rounded-2xl p-6 text-white border border-slate-800 font-mono space-y-4 shadow-2xl relative">
            <h4 className="text-xs font-bold text-emerald-400 pb-2 border-b border-slate-800 flex items-center justify-between">
              <span>Ethereum Gas & Payload Profile</span>
              <button onClick={() => setShowEtherscan(false)} className="text-slate-400 hover:text-rose-500 font-bold text-[11px] cursor-pointer">Close ✕</button>
            </h4>

            <div className="space-y-2.5 text-[10.5px] text-slate-300">
              <div><span className="text-slate-500 font-bold block">TRANSACTION HASH:</span> <span className="text-emerald-300 break-all">{block.txHash}</span></div>
              <div><span className="text-slate-500 font-bold block">CONFIRMATIONS:</span> <span className="text-emerald-450 font-bold">64+ Block Confirmations (Mined)</span></div>
              <div><span className="text-slate-500 font-bold block">GAS USED:</span> <span>42,891 Gwei ($1.45 USD)</span></div>
              <div><span className="text-slate-500 font-bold block pb-1 border-b border-slate-800">SMART CONTRACT:</span> <span className="text-slate-400">0xIqraAttestationRegistrySepoliaContractAddress</span></div>
              <div><span className="text-slate-500 font-bold block">DEGREE HASH ANCHOR:</span> <span className="text-amber-400 tracking-tight font-semibold break-all">{block.degreeHash}</span></div>
              <div><span className="text-slate-500 font-bold block">TRANSCRIPT SEED HASH:</span> <span className="text-amber-400 tracking-tight font-semibold break-all">{block.transcriptHash}</span></div>
              <div><span className="text-slate-500 font-bold block">ATTESTATION PLUG HASH:</span> <span className="text-amber-400 tracking-tight font-semibold break-all">{block.attestationHash}</span></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
