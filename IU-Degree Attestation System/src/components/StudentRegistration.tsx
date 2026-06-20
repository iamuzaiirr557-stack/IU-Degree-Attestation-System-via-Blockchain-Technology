/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Check,
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
  User,
  FileCheck,
  Image,
  CreditCard,
  Building,
  Upload,
  Download,
  Info,
  DollarSign,
  AlertTriangle,
  ClipboardCopy,
  CheckSquare,
  Sparkles,
  Award,
  BookOpen,
  LayoutDashboard
} from "lucide-react";

interface StudentRegistrationProps {
  setView: (view: string) => void;
  setStudentUser: (user: any) => void;
  setLastSubmittedAppId: (id: string) => void;
}

export default function StudentRegistration({
  setView,
  setStudentUser,
  setLastSubmittedAppId
}: StudentRegistrationProps) {
  const [step, setStep] = useState(2); // Start at personal info (step 2) as account is pre-created by portal

  // Form Fields State
  const [fullName, setFullName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [cnic, setCnic] = useState("");
  const [dob, setDob] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [purpose, setPurpose] = useState("Higher education");
  const [destination, setDestination] = useState("");

  // Document Uploads State
  const [uploadedCnicFront, setUploadedCnicFront] = useState<File | null>(null);
  const [uploadedCnicBack, setUploadedCnicBack] = useState<File | null>(null);
  const [uploadedTranscript, setUploadedTranscript] = useState<File | null>(null);
  const [uploadedMarksheet, setUploadedMarksheet] = useState<File | null>(null);
  const [uploadedPhoto, setUploadedPhoto] = useState<File | null>(null);

  // Payment Options State
  const [paymentMethod, setPaymentMethod] = useState<'Crypto' | 'Manual'>('Crypto');
  const [cryptoCurrency, setCryptoCurrency] = useState<'USDT' | 'TRX' | 'BNB'>('USDT');
  const [txHash, setTxHash] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [network, setNetwork] = useState("ERC-20 (Ethereum)");
  const [bankRef, setBankRef] = useState("");
  const [uploadedReceipt, setUploadedReceipt] = useState<File | null>(null);

  // Declarations checkboxes
  const [decl1, setDecl1] = useState(false);
  const [decl2, setDecl2] = useState(false);
  const [decl3, setDecl3] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [successAppId, setSuccessAppId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Draft Sync and Profile Autopopulation states
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);

  const saveDraftToDatabase = async () => {
    const activeEmail = email || sessionStorage.getItem("studentEmail");
    if (!activeEmail) {
      alert("Official university email key is required to register this draft state.");
      return;
    }
    setLoadingDraft(true);
    try {
      const draftData = {
        fullName,
        fatherName,
        cnic,
        dob,
        phone,
        address,
        purpose,
        destination,
        paymentMethod,
        txHash,
        walletAddress,
        network,
        bankRef
      };
      const res = await fetch("/api/student/save-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: activeEmail, draftData })
      });
      if (!res.ok) throw new Error("Registrar server discarded draft update");
      const data = await res.json();
      setDraftSavedAt(data.updatedAt);
      alert("Consensus Draft State synchronized and saved securely on system nodes! You can return later to complete submission.");
    } catch (err: any) {
      alert("Failed to synchronize draft with cloud ledgers: " + err.message);
    } finally {
      setLoadingDraft(false);
    }
  };

  const loadDraftFromDatabase = async (activeEmail: string) => {
    try {
      const res = await fetch(`/api/student/draft?email=${encodeURIComponent(activeEmail)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.draft && data.draft.draftData) {
          const dd = data.draft.draftData;
          if (dd.fullName) setFullName(dd.fullName);
          if (dd.fatherName) setFatherName(dd.fatherName);
          if (dd.cnic) setCnic(dd.cnic);
          if (dd.dob) setDob(dd.dob);
          if (dd.phone) setPhone(dd.phone);
          if (dd.address) setAddress(dd.address);
          if (dd.purpose) setPurpose(dd.purpose);
          if (dd.destination) setDestination(dd.destination);
          if (dd.paymentMethod) setPaymentMethod(dd.paymentMethod);
          if (dd.txHash) setTxHash(dd.txHash);
          if (dd.walletAddress) setWalletAddress(dd.walletAddress);
          if (dd.network) setNetwork(dd.network);
          if (dd.bankRef) setBankRef(dd.bankRef);
          setDraftSavedAt(data.draft.updatedAt);
        }
      }
    } catch (err) {
      console.error("Cloud draft sync restoration failed:", err);
    }
  };

  useEffect(() => {
    const rawProfile = sessionStorage.getItem("studentProfile");
    const activeEmail = sessionStorage.getItem("studentEmail") || "";
    if (rawProfile) {
      try {
        const profile = JSON.parse(rawProfile);
        setFullName(profile.studentName || "");
        setFatherName(profile.fatherName || "");
        setEmail(profile.email || "");
      } catch (err) {
        console.error("Profile parsing error");
      }
    } else if (activeEmail) {
      setEmail(activeEmail);
    }

    if (activeEmail) {
      loadDraftFromDatabase(activeEmail);
    }
  }, []);

  const updateField = (field: string, value: any, setter: (val: any) => void) => {
    setter(value);
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const changeStep = (targetStep: number) => {
    setErrors({});
    setStep(targetStep);
  };

  const checkEmailAndGo = () => {
    const newErrors: Record<string, string> = {};
    if (!fullName || !fullName.trim()) newErrors.fullName = "Full Name must not be empty";
    if (!fatherName || !fatherName.trim()) newErrors.fatherName = "Father's Name must not be empty";
    if (!cnic || !cnic.trim()) newErrors.cnic = "CNIC Number must not be empty";
    if (!dob) newErrors.dob = "Date of Birth must not be empty";
    if (!email || !email.trim()) {
      newErrors.email = "Official Email must not be empty";
    } else if (!email.trim().toLowerCase().includes("@iqra")) {
      newErrors.email = "You must use a school @iqra email domain to register";
    }
    if (!phone || !phone.trim()) newErrors.phone = "Phone Number must not be empty";
    if (!address || !address.trim()) newErrors.address = "Current Address must not be empty";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      alert("Please complete all mandatory information fields. Look for red indicators below.");
      return;
    }

    setErrors({});
    setStep(3);
  };

  const checkDocsAndGo = () => {
    const newErrors: Record<string, string> = {};
    if (!uploadedCnicFront) newErrors.uploadedCnicFront = "CNIC Front Scan must be uploaded";
    if (!uploadedCnicBack) newErrors.uploadedCnicBack = "CNIC Back Scan must be uploaded";
    if (!uploadedTranscript) newErrors.uploadedTranscript = "Official Transcript PDF must be uploaded";
    if (!uploadedMarksheet) newErrors.uploadedMarksheet = "Intermediate Marksheet must be uploaded";
    if (!uploadedPhoto) newErrors.uploadedPhoto = "Passport Photo must be uploaded";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      alert("Please upload and scan all five mandatory academic and verification document layers before proceeding.");
      return;
    }
    setErrors({});
    setStep(4);
  };

  const checkPaymentAndGo = () => {
    const newErrors: Record<string, string> = {};
    if (paymentMethod === 'Crypto') {
      if (!txHash || !txHash.trim()) newErrors.txHash = "Transaction Hash must not be empty";
      if (!walletAddress || !walletAddress.trim()) newErrors.walletAddress = "Wallet Address must not be empty";
    } else {
      if (!bankRef || !bankRef.trim()) newErrors.bankRef = "Bank Reference / Transaction ID must not be empty";
      if (!uploadedReceipt) newErrors.uploadedReceipt = "Deposit Receipt screenshot must be uploaded";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      alert("Please complete all mandatory payment fields to proceed.");
      return;
    }
    setErrors({});
    setStep(5);
  };

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {};
    if (!decl1) newErrors.decl1 = "You must acknowledge this declaration";
    if (!decl2) newErrors.decl2 = "You must authorize Registrar checks";
    if (!decl3) newErrors.decl3 = "You must confirm legal honesty constraints";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      alert("Please acknowledge all three legally-binding declarations to complete attestation.");
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      // FileReader Helper to read File objects as Base64 strings
      const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => {
            const resStr = reader.result as string;
            resolve(resStr.split(",")[1] || "");
          };
          reader.onerror = () => resolve("");
          reader.readAsDataURL(file);
        });
      };

      let cnicFrontBase64 = "";
      let cnicBackBase64 = "";
      let transcriptBase64 = "";
      let marksheetBase64 = "";
      let photoBase64 = "";
      let receiptBase64 = "";

      if (uploadedCnicFront) cnicFrontBase64 = await fileToBase64(uploadedCnicFront);
      if (uploadedCnicBack) cnicBackBase64 = await fileToBase64(uploadedCnicBack);
      if (uploadedTranscript) transcriptBase64 = await fileToBase64(uploadedTranscript);
      if (uploadedMarksheet) marksheetBase64 = await fileToBase64(uploadedMarksheet);
      if (uploadedPhoto) photoBase64 = await fileToBase64(uploadedPhoto);
      if (uploadedReceipt) receiptBase64 = await fileToBase64(uploadedReceipt);

      const payload = {
        name: fullName,
        fatherName,
        cnic,
        dob,
        email,
        phone,
        address,
        purpose,
        destinationCountry: destination,
        paymentMethod,
        txHash: paymentMethod === 'Crypto' ? txHash : "",
        walletAddress: paymentMethod === 'Crypto' ? walletAddress : "",
        network: paymentMethod === 'Crypto' ? network : "Local Network",
        bankRef: paymentMethod === 'Manual' ? bankRef : "",
        cnicFrontBase64,
        cnicFrontMime: uploadedCnicFront?.type || "image/png",
        cnicBackBase64,
        cnicBackMime: uploadedCnicBack?.type || "image/png",
        transcriptBase64,
        transcriptMime: uploadedTranscript?.type || "application/pdf",
        marksheetBase64,
        marksheetMime: uploadedMarksheet?.type || "application/pdf",
        photoBase64,
        photoMime: uploadedPhoto?.type || "image/png",
        receiptBase64,
        receiptMime: uploadedReceipt?.type || "image/png"
      };

      const res = await fetch("/api/applications/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Network server refused submission");
      const data = await res.json();

      setSuccessAppId(data.id);
      setLastSubmittedAppId(data.id);
      setStudentUser({ email, name: fullName });
      sessionStorage.setItem("studentEmail", email);
      sessionStorage.setItem("studentName", fullName);
      
      // Delete finalized draft from the server ledger cleanly
      try {
        await fetch("/api/student/delete-draft", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email })
        });
      } catch (err) {
        console.warn("Could not clean up draft state:", err);
      }

      setStep(6);
    } catch (e: any) {
      alert("Failure submitting request: " + e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[760px] mx-auto px-4 py-8">
      {/* Mini head info */}
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-navy text-gold text-lg font-bold rounded-lg flex items-center justify-center">
            IU
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-800 leading-tight">Attestation Submission Desk</h2>
            <p className="text-[10px] text-slate-400 font-mono">Iqra University Registrar Office</p>
          </div>
        </div>
        <button
          onClick={() => setView("home")}
          className="flex items-center space-x-1.5 text-xs text-slate-500 hover:text-navy font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Exit Portal</span>
        </button>
      </div>

      {/* Modern Horizontal Stepper List (Phase 5) */}
      {step < 6 && (
        <div className="flex justify-between items-start mb-8 relative px-4 select-none">
          {/* Progress bar line */}
          <div className="absolute top-4 left-10 right-10 h-[2px] bg-slate-200 -z-10">
            <div
              className="h-full bg-navy transition-all duration-300"
              style={{ width: `${((step - 1) / 4) * 100}%` }}
            ></div>
          </div>

          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-semibold ${step > 1 ? "bg-navy border-navy text-gold" : "bg-white border-slate-300 text-slate-400"}`}>
              {step > 1 ? <Check className="w-4 h-4" /> : "1"}
            </div>
            <span className="text-[10px] text-slate-400 font-medium mt-1 uppercase tracking-wider">Account</span>
          </div>

          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-semibold transition ${step === 2 ? "bg-navy border-navy text-gold ring-4 ring-navy/15" : step > 2 ? "bg-navy border-navy text-gold" : "bg-white border-slate-300 text-slate-400"}`}>
              {step > 2 ? <Check className="w-4 h-4" /> : "2"}
            </div>
            <span className={`text-[10px] font-semibold mt-1 uppercase tracking-wider ${step === 2 ? "text-navy" : "text-slate-400"}`}>Personal</span>
          </div>

          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-semibold transition ${step === 3 ? "bg-navy border-navy text-gold ring-4 ring-navy/15" : step > 3 ? "bg-navy border-navy text-gold" : "bg-white border-slate-300 text-slate-400"}`}>
              {step > 3 ? <Check className="w-4 h-4" /> : "3"}
            </div>
            <span className={`text-[10px] font-semibold mt-1 uppercase tracking-wider ${step === 3 ? "text-navy" : "text-slate-400"}`}>Documents</span>
          </div>

          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-semibold transition ${step === 4 ? "bg-navy border-navy text-gold ring-4 ring-navy/15" : step > 4 ? "bg-navy border-navy text-gold" : "bg-white border-slate-300 text-slate-400"}`}>
              {step > 4 ? <Check className="w-4 h-4" /> : "4"}
            </div>
            <span className={`text-[10px] font-semibold mt-1 uppercase tracking-wider ${step === 4 ? "text-navy" : "text-slate-400"}`}>Payment</span>
          </div>

          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-semibold transition ${step === 5 ? "bg-navy border-navy text-gold ring-4 ring-navy/15" : "bg-white border-slate-300 text-slate-400"}`}>
              5
            </div>
            <span className={`text-[10px] font-semibold mt-1 uppercase tracking-wider ${step === 5 ? "text-navy" : "text-slate-400"}`}>Review</span>
          </div>
        </div>
      )}

      {/* STEP 2: PERSONAL INFO */}
      {step === 2 && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden max-w-full">
          <div className="bg-navy p-5 text-white flex items-center space-x-3">
            <User className="w-5 h-5 text-gold" />
            <div>
              <h3 className="font-bold text-sm tracking-tight">Personal Information Input</h3>
              <p className="text-[10px] text-slate-300 mt-0.5">Please ensure all identity details exactly represent your CNIC document register.</p>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <div className="bg-navy-light/60 border border-navy/10 rounded-xl p-3.5 flex items-start space-x-3 text-xs leading-relaxed text-blue-900">
              <Info className="w-4.5 h-4.5 text-navy shrink-0 mt-0.5" />
              <span>
                <b>Academic Notice:</b> All actual degree, campus, and GPA attributes will be automatically extracted from your transcript scan using the Intelligent OCR engines during validation and does not need manual input.
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  placeholder="Exactly as written on CNIC"
                  value={fullName}
                  onChange={(e) => updateField("fullName", e.target.value, setFullName)}
                  className={`w-full bg-slate-50 border rounded-md px-3 py-2 text-xs focus:outline-none transition-colors ${
                    errors.fullName ? "border-rose-500 bg-rose-50/10 focus:border-rose-500" : "border-slate-200 focus:border-navy"
                  }`}
                />
                {errors.fullName && (
                  <p className="text-rose-600 text-[10px] font-semibold mt-1">⚠️ This field is mandatory and must not be empty</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Father's Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  placeholder="Exactly as written on CNIC"
                  value={fatherName}
                  onChange={(e) => updateField("fatherName", e.target.value, setFatherName)}
                  className={`w-full bg-slate-50 border rounded-md px-3 py-2 text-xs focus:outline-none transition-colors ${
                    errors.fatherName ? "border-rose-500 bg-rose-50/10 focus:border-rose-500" : "border-slate-200 focus:border-navy"
                  }`}
                />
                {errors.fatherName && (
                  <p className="text-rose-600 text-[10px] font-semibold mt-1">⚠️ This field is mandatory and must not be empty</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">CNIC Number <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  placeholder="E.g. 42201-1234567-1"
                  value={cnic}
                  onChange={(e) => updateField("cnic", e.target.value, setCnic)}
                  className={`w-full bg-slate-50 border rounded-md px-3 py-2 text-xs focus:outline-none font-mono transition-colors ${
                    errors.cnic ? "border-rose-500 bg-rose-50/10 focus:border-rose-500" : "border-slate-200 focus:border-navy"
                  }`}
                />
                {errors.cnic ? (
                  <p className="text-rose-600 text-[10px] font-semibold mt-1">⚠️ This field is mandatory and must not be empty</p>
                ) : (
                  <span className="text-[10px] text-slate-400 mt-1 block">Format: XXXXX-XXXXXXX-X</span>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth <span className="text-red-500">*</span></label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => updateField("dob", e.target.value, setDob)}
                  className={`w-full bg-slate-50 border rounded-md px-3 py-2 text-xs focus:outline-none transition-colors ${
                    errors.dob ? "border-rose-500 bg-rose-50/10 focus:border-rose-500" : "border-slate-200 focus:border-navy"
                  }`}
                />
                {errors.dob && (
                  <p className="text-rose-600 text-[10px] font-semibold mt-1">⚠️ Date of birth must not be empty</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Official Email Address <span className="text-red-500">*</span></label>
                <input
                  type="email"
                  placeholder="E.g. student@iqra.edu.pk"
                  value={email}
                  onChange={(e) => updateField("email", e.target.value, setEmail)}
                  className={`w-full bg-slate-50 border rounded-md px-3 py-2 text-xs focus:outline-none transition-colors ${
                    errors.email ? "border-rose-500 bg-rose-50/10 focus:border-rose-500" : "border-slate-200 focus:border-navy"
                  }`}
                />
                {errors.email ? (
                  <p className="text-rose-600 text-[10px] font-semibold mt-1">⚠️ {errors.email}</p>
                ) : (
                  <span className="text-[10px] text-slate-400 mt-1 block">Must contain registered school signature (@iqra)</span>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number <span className="text-red-500">*</span></label>
                <input
                  type="tel"
                  placeholder="E.g. +92 300 0000000"
                  value={phone}
                  onChange={(e) => updateField("phone", e.target.value, setPhone)}
                  className={`w-full bg-slate-50 border rounded-md px-3 py-2 text-xs focus:outline-none transition-colors ${
                    errors.phone ? "border-rose-500 bg-rose-50/10 focus:border-rose-500" : "border-slate-200 focus:border-navy"
                  }`}
                />
                {errors.phone && (
                  <p className="text-rose-600 text-[10px] font-semibold mt-1">⚠️ This field is mandatory and must not be empty</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Current Address <span className="text-red-500">*</span></label>
              <textarea
                placeholder="Complete current home mailing address (e.g., Street, Area, City)..."
                value={address}
                onChange={(e) => updateField("address", e.target.value, setAddress)}
                className={`w-full bg-slate-50 border rounded-md px-3 py-2 text-xs focus:outline-none h-16 resize-none transition-colors ${
                  errors.address ? "border-rose-500 bg-rose-50/10 focus:border-rose-500" : "border-slate-200 focus:border-navy"
                }`}
              />
              {errors.address && (
                <p className="text-rose-600 text-[10px] font-semibold mt-1">⚠️ Current physical address must not be empty</p>
              )}
            </div>

            <div className="border-t border-slate-100 pt-5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-3">Attestation Metadata</span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Purpose <span className="text-red-500">*</span></label>
                  <select
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-xs focus:outline-none focus:border-navy"
                  >
                    <option>Employment abroad</option>
                    <option>Higher education</option>
                    <option>Government job</option>
                    <option>Embassy visa requirement</option>
                    <option>Professional licensing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Destination Country <span className="text-slate-400 font-normal">(Optional)</span></label>
                  <input
                    type="text"
                    placeholder="E.g. UAE, UK, Canada"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-xs focus:outline-none focus:border-navy"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-5 flex justify-between items-center text-xs">
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={saveDraftToDatabase}
                  disabled={loadingDraft}
                  className="bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-extrabold py-2 px-3.5 rounded-lg transition disabled:opacity-50 cursor-pointer flex items-center space-x-1.5 shadow-2xs"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>{loadingDraft ? "Syncing..." : "Save Draft State"}</span>
                </button>
                {draftSavedAt && (
                  <span className="text-[10px] text-emerald-600 font-mono font-semibold animate-fade-in bg-emerald-50 px-2 py-0.5 rounded-sm">
                    ✓ Saved: {new Date(draftSavedAt).toLocaleTimeString()}
                  </span>
                )}
              </div>
              <button
                onClick={checkEmailAndGo}
                className="bg-navy hover:bg-navy-dark text-gold font-semibold py-2.5 px-6 rounded-md transition flex items-center space-x-1 cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: DOCUMENT UPLOAD */}
      {step === 3 && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="bg-navy p-5 text-white flex items-center space-x-3">
            <Upload className="w-5 h-5 text-gold" />
            <div>
              <h3 className="font-bold text-sm tracking-tight">Document Upload Workspace</h3>
              <p className="text-[10px] text-slate-300 mt-0.5">Please provide clean scans of the five mandatory verification cards and documents.</p>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div className="bg-navy-light/60 border border-navy/10 rounded-xl p-3.5 flex items-start space-x-3 text-xs leading-relaxed text-blue-900 mb-4">
              <Info className="w-4.5 h-4.5 text-navy shrink-0 mt-0.5" />
              <span>
                <b>OCR Gate Warning:</b> The intelligent extractor automatically analyzes each uploaded asset. Ensure high legibility (minimum 300 DPI). CNIC expiration, low transcript records (CGPA under 2.5), or blurry files will flag manual OCR exceptions under strict administrative compliance.
              </span>
            </div>

            {/* Hidden Input File Elements for real OS file system interaction */}
            <input
              id="cnicFrontFileInput"
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onClick={(e) => { (e.target as HTMLInputElement).value = ''; }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) updateField("uploadedCnicFront", file, setUploadedCnicFront);
              }}
            />
            <input
              id="cnicBackFileInput"
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onClick={(e) => { (e.target as HTMLInputElement).value = ''; }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) updateField("uploadedCnicBack", file, setUploadedCnicBack);
              }}
            />
            <input
              id="transcriptFileInput"
              type="file"
              accept=".pdf,image/*"
              className="hidden"
              onClick={(e) => { (e.target as HTMLInputElement).value = ''; }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) updateField("uploadedTranscript", file, setUploadedTranscript);
              }}
            />
            <input
              id="marksheetFileInput"
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onClick={(e) => { (e.target as HTMLInputElement).value = ''; }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) updateField("uploadedMarksheet", file, setUploadedMarksheet);
              }}
            />
            <input
              id="photoFileInput"
              type="file"
              accept="image/*"
              className="hidden"
              onClick={(e) => { (e.target as HTMLInputElement).value = ''; }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) updateField("uploadedPhoto", file, setUploadedPhoto);
              }}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* CNIC Front */}
              <div
                onClick={() => {
                  document.getElementById("cnicFrontFileInput")?.click();
                }}
                className={`border rounded-xl p-4 transition-all text-center cursor-pointer ${
                  uploadedCnicFront
                    ? "border-emerald-500 bg-emerald-50/20"
                    : errors.uploadedCnicFront
                    ? "border-rose-500 bg-rose-50/10 hover:bg-rose-50/20"
                    : "border-slate-200 hover:border-navy bg-slate-50 hover:bg-slate-100"
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-2 text-xs font-bold ${uploadedCnicFront ? "bg-emerald-500 text-white" : errors.uploadedCnicFront ? "bg-rose-550 text-white" : "bg-slate-200 text-slate-500"}`}>
                  {uploadedCnicFront ? <Check className="w-4 h-4" /> : "1"}
                </div>
                <h4 className="text-xs font-semibold text-slate-800">CNIC Front Scan <span className="text-red-500">*</span></h4>
                <p className="text-[10px] text-slate-400 mt-1">Photo, CNIC number, full name</p>
                {uploadedCnicFront ? (
                  <div className="mt-2 flex flex-col items-center">
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full inline-block border border-emerald-200 font-semibold max-w-full truncate">
                      {uploadedCnicFront.name} ({(uploadedCnicFront.size / (1024 * 1024)).toFixed(1)} MB) ✓
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateField("uploadedCnicFront", null, setUploadedCnicFront);
                      }}
                      className="text-[9px] text-rose-500 hover:text-rose-700 font-semibold mt-1 cursor-pointer block hover:underline"
                    >
                      Remove file
                    </button>
                  </div>
                ) : (
                  <div>
                    <span className="text-[10px] text-navy font-semibold hover:underline mt-2 inline-block">Click to upload</span>
                    {errors.uploadedCnicFront && (
                      <p className="text-rose-600 text-[10px] font-semibold mt-1">⚠️ {errors.uploadedCnicFront}</p>
                    )}
                  </div>
                )}
              </div>

              {/* CNIC Back */}
              <div
                onClick={() => {
                  document.getElementById("cnicBackFileInput")?.click();
                }}
                className={`border rounded-xl p-4 transition-all text-center cursor-pointer ${
                  uploadedCnicBack
                    ? "border-emerald-500 bg-emerald-50/20"
                    : errors.uploadedCnicBack
                    ? "border-rose-500 bg-rose-50/10 hover:bg-rose-50/20"
                    : "border-slate-200 hover:border-navy bg-slate-50 hover:bg-slate-100"
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-2 text-xs font-bold ${uploadedCnicBack ? "bg-emerald-500 text-white" : errors.uploadedCnicBack ? "bg-rose-550 text-white" : "bg-slate-200 text-slate-500"}`}>
                  {uploadedCnicBack ? <Check className="w-4 h-4" /> : "2"}
                </div>
                <h4 className="text-xs font-semibold text-slate-800">CNIC Back Scan <span className="text-red-500">*</span></h4>
                <p className="text-[10px] text-slate-400 mt-1">Father's name, issue/expiry dates</p>
                {uploadedCnicBack ? (
                  <div className="mt-2 flex flex-col items-center">
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full inline-block border border-emerald-200 font-semibold max-w-full truncate">
                      {uploadedCnicBack.name} ({(uploadedCnicBack.size / (1024 * 1024)).toFixed(1)} MB) ✓
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateField("uploadedCnicBack", null, setUploadedCnicBack);
                      }}
                      className="text-[9px] text-rose-500 hover:text-rose-700 font-semibold mt-1 cursor-pointer block hover:underline"
                    >
                      Remove file
                    </button>
                  </div>
                ) : (
                  <div>
                    <span className="text-[10px] text-navy font-semibold hover:underline mt-2 inline-block">Click to upload</span>
                    {errors.uploadedCnicBack && (
                      <p className="text-rose-600 text-[10px] font-semibold mt-1">⚠️ {errors.uploadedCnicBack}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Transcript */}
              <div
                onClick={() => {
                  document.getElementById("transcriptFileInput")?.click();
                }}
                className={`border rounded-xl p-4 transition-all text-center cursor-pointer ${
                  uploadedTranscript
                    ? "border-emerald-500 bg-emerald-50/20"
                    : errors.uploadedTranscript
                    ? "border-rose-500 bg-rose-50/10 hover:bg-rose-50/20"
                    : "border-slate-200 hover:border-navy bg-slate-50 hover:bg-slate-100"
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-2 text-xs font-bold ${uploadedTranscript ? "bg-emerald-500 text-white" : errors.uploadedTranscript ? "bg-rose-550 text-white" : "bg-slate-200 text-slate-500"}`}>
                  {uploadedTranscript ? <Check className="w-4 h-4" /> : "3"}
                </div>
                <h4 className="text-xs font-semibold text-slate-800">Official Transcript PDF <span className="text-red-500">*</span></h4>
                <p className="text-[10px] text-slate-400 mt-1">Roll number, campus, degree name & CGPA</p>
                {uploadedTranscript ? (
                  <div className="mt-2 flex flex-col items-center">
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full inline-block border border-emerald-200 font-semibold max-w-full truncate">
                      {uploadedTranscript.name} ({(uploadedTranscript.size / (1024 * 1024)).toFixed(1)} MB) ✓
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateField("uploadedTranscript", null, setUploadedTranscript);
                      }}
                      className="text-[9px] text-rose-500 hover:text-rose-700 font-semibold mt-1 cursor-pointer block hover:underline"
                    >
                      Remove file
                    </button>
                  </div>
                ) : (
                  <div>
                    <span className="text-[10px] text-navy font-semibold hover:underline mt-2 inline-block">Click to upload</span>
                    {errors.uploadedTranscript && (
                      <p className="text-rose-600 text-[10px] font-semibold mt-1">⚠️ {errors.uploadedTranscript}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Intermediate Marksheet */}
              <div
                onClick={() => {
                  document.getElementById("marksheetFileInput")?.click();
                }}
                className={`border rounded-xl p-4 transition-all text-center cursor-pointer ${
                  uploadedMarksheet
                    ? "border-emerald-500 bg-emerald-50/20"
                    : errors.uploadedMarksheet
                    ? "border-rose-500 bg-rose-50/10 hover:bg-rose-50/20"
                    : "border-slate-200 hover:border-navy bg-slate-50 hover:bg-slate-100"
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-2 text-xs font-bold ${uploadedMarksheet ? "bg-emerald-500 text-white" : errors.uploadedMarksheet ? "bg-rose-550 text-white" : "bg-slate-200 text-slate-500"}`}>
                  {uploadedMarksheet ? <Check className="w-4 h-4" /> : "4"}
                </div>
                <h4 className="text-xs font-semibold text-slate-800">Intermediate Marksheet <span className="text-red-500">*</span></h4>
                <p className="text-[10px] text-slate-400 mt-1">Total marks, obtained marks & percentage</p>
                {uploadedMarksheet ? (
                  <div className="mt-2 flex flex-col items-center">
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full inline-block border border-emerald-200 font-semibold max-w-full truncate">
                      {uploadedMarksheet.name} ({(uploadedMarksheet.size / (1024 * 1024)).toFixed(1)} MB) ✓
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateField("uploadedMarksheet", null, setUploadedMarksheet);
                      }}
                      className="text-[9px] text-rose-500 hover:text-rose-700 font-semibold mt-1 cursor-pointer block hover:underline"
                    >
                      Remove file
                    </button>
                  </div>
                ) : (
                  <div>
                    <span className="text-[10px] text-navy font-semibold hover:underline mt-2 inline-block">Click to upload</span>
                    {errors.uploadedMarksheet && (
                      <p className="text-rose-600 text-[10px] font-semibold mt-1">⚠️ {errors.uploadedMarksheet}</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Passport Photo */}
            <div className="max-w-sm mx-auto">
              <div
                onClick={() => {
                  document.getElementById("photoFileInput")?.click();
                }}
                className={`border rounded-xl p-4 transition-all text-center cursor-pointer ${
                  uploadedPhoto
                    ? "border-emerald-500 bg-emerald-50/20"
                    : errors.uploadedPhoto
                    ? "border-rose-500 bg-rose-50/10 hover:bg-rose-50/20"
                    : "border-slate-200 hover:border-navy bg-slate-50 hover:bg-slate-100"
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-2 text-xs font-bold ${uploadedPhoto ? "bg-emerald-500 text-white" : errors.uploadedPhoto ? "bg-rose-550 text-white" : "bg-slate-200 text-slate-500"}`}>
                  {uploadedPhoto ? <Check className="w-4 h-4" /> : "5"}
                </div>
                <h4 className="text-xs font-semibold text-slate-800">Passport Photo <span className="text-red-500">*</span></h4>
                <p className="text-[10px] text-slate-400 mt-1">White background, clear face</p>
                {uploadedPhoto ? (
                  <div className="mt-2 flex flex-col items-center">
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full inline-block border border-emerald-200 font-semibold max-w-full truncate">
                      {uploadedPhoto.name} ({(uploadedPhoto.size / (1024 * 1024)).toFixed(1)} MB) ✓
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateField("uploadedPhoto", null, setUploadedPhoto);
                      }}
                      className="text-[9px] text-rose-500 hover:text-rose-700 font-semibold mt-1 cursor-pointer block hover:underline"
                    >
                      Remove file
                    </button>
                  </div>
                ) : (
                  <div>
                    <span className="text-[10px] text-navy font-semibold hover:underline mt-2 inline-block">Click to upload</span>
                    {errors.uploadedPhoto && (
                      <p className="text-rose-600 text-[10px] font-semibold mt-1">⚠️ {errors.uploadedPhoto}</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-slate-400 text-[10px] leading-relaxed">
              <span className="font-semibold block mb-1 text-slate-600 uppercase tracking-wider">File Specifications</span>
              <ul className="list-disc pl-4 space-y-1">
                <li>Supported formats: JPG, PNG, PDF. Total file-size cannot cross 5MB per upload.</li>
                <li>Ensure there are no lighting glare reflections or shadows masking data fields on document scans.</li>
              </ul>
            </div>

            <div className="border-t border-slate-100 pt-5 flex justify-between items-center text-xs">
              <button
                onClick={() => changeStep(2)}
                className="flex items-center space-x-1.5 px-4 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-md font-semibold"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <span className="text-slate-400 font-medium">Page 3 of 5</span>
              <button
                onClick={checkDocsAndGo}
                className="bg-navy hover:bg-navy-dark text-gold font-semibold py-2.5 px-6 rounded-md transition flex items-center space-x-1"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: PAYMENT OPTIONS */}
      {step === 4 && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="bg-navy p-5 text-white flex items-center space-x-3">
            <CreditCard className="w-5 h-5 text-gold" />
            <div>
              <h3 className="font-bold text-sm tracking-tight">Fee Remittance Desk</h3>
              <p className="text-[10px] text-slate-300 mt-0.5">Choose your ideal mechanism to settle the attestation handling fees.</p>
            </div>
          </div>

          <div className="p-6">
            <div className="flex border border-slate-200 rounded-lg overflow-hidden mb-6 p-1 bg-slate-50">
              <button
                onClick={() => setPaymentMethod('Crypto')}
                className={`flex-1 py-2 text-xs font-semibold rounded-md transition ${paymentMethod === 'Crypto' ? "bg-navy text-gold shadow-xs" : "text-slate-500 hover:text-slate-800"}`}
              >
                Cryptocurrency
              </button>
              <button
                onClick={() => setPaymentMethod('Manual')}
                className={`flex-1 py-2 text-xs font-semibold rounded-md transition ${paymentMethod === 'Manual' ? "bg-navy text-gold shadow-xs" : "text-slate-500 hover:text-slate-800"}`}
              >
                Manual Bank Transfer
              </button>
            </div>

            {paymentMethod === 'Crypto' ? (
              <div className="space-y-4">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">Cryptocurrency Ledger Payment</span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => { setCryptoCurrency('USDT'); setNetwork("ERC-20 (Ethereum)"); }}
                    className={`border p-3.5 rounded-lg text-center transition flex flex-col items-center justify-center ${cryptoCurrency === 'USDT' ? "border-navy bg-navy-light text-navy" : "border-slate-200 bg-slate-50"}`}
                  >
                    <span className="font-bold text-xs">USDT</span>
                    <span className="text-[9px] mt-0.5 font-medium text-slate-450">Tether</span>
                  </button>

                  <button
                    onClick={() => { setCryptoCurrency('TRX'); setNetwork("TRC-20 (Tron)"); }}
                    className={`border p-3.5 rounded-lg text-center transition flex flex-col items-center justify-center ${cryptoCurrency === 'TRX' ? "border-navy bg-navy-light text-navy" : "border-slate-200 bg-slate-50"}`}
                  >
                    <span className="font-bold text-xs">TRX</span>
                    <span className="text-[9px] mt-0.5 font-medium text-slate-450">Tron</span>
                  </button>

                  <button
                    onClick={() => { setCryptoCurrency('BNB'); setNetwork("BEP-20 (BSC)"); }}
                    className={`border p-3.5 rounded-lg text-center transition flex flex-col items-center justify-center ${cryptoCurrency === 'BNB' ? "border-navy bg-navy-light text-navy" : "border-slate-200 bg-slate-50"}`}
                  >
                    <span className="font-bold text-xs">BNB</span>
                    <span className="text-[9px] mt-0.5 font-medium text-slate-450">BSC Coin</span>
                  </button>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 font-mono text-xs text-slate-600 block leading-normal space-y-1">
                  <div>Required: <b className="text-slate-900">{cryptoCurrency === 'USDT' ? "50 USDT" : cryptoCurrency === 'TRX' ? "250 TRX" : "0.1 BNB"}</b></div>
                  <div className="flex items-center justify-between text-[11px] gap-2 pt-1 border-t border-slate-200/60">
                    <span className="truncate">Wallet: <b>{cryptoCurrency === 'USDT' ? "0x3A7f9E2d2943A11C9E2B4F1" : cryptoCurrency === 'TRX' ? "TQa7f9E2d2943A11C9E2B4F1" : "bnb1qxy2kgdygjr"}</b></span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(cryptoCurrency === 'USDT' ? "0x3A7f9E2d2943A11C9E2B4F1" : cryptoCurrency === 'TRX' ? "TQa7f9E2d2943A11C9E2B4F1" : "bnb1qxy2kgdygjr");
                        alert("Wallet copied!");
                      }}
                      className="text-navy font-semibold text-[10px] shrink-0"
                    >
                      Copy
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-705 mb-1">Transaction Hash <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      placeholder="Paste your transaction hex 0x..."
                      value={txHash}
                      onChange={(e) => updateField("txHash", e.target.value, setTxHash)}
                      className={`w-full bg-slate-50 border rounded-md px-3 py-2 text-xs focus:outline-none font-mono transition-colors ${
                        errors.txHash ? "border-rose-500 bg-rose-50/10 focus:border-rose-500" : "border-slate-200 focus:border-navy"
                      }`}
                    />
                    {errors.txHash && (
                      <p className="text-rose-600 text-[10px] font-semibold mt-1">⚠️ Transaction hash must not be empty</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-750 mb-1">Your Wallet Address <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      placeholder="Enter your wallet address"
                      value={walletAddress}
                      onChange={(e) => updateField("walletAddress", e.target.value, setWalletAddress)}
                      className={`w-full bg-slate-50 border rounded-md px-3 py-2 text-xs focus:outline-none font-mono transition-colors ${
                        errors.walletAddress ? "border-rose-500 bg-rose-50/10 focus:border-rose-500" : "border-slate-200 focus:border-navy"
                      }`}
                    />
                    {errors.walletAddress && (
                      <p className="text-rose-600 text-[10px] font-semibold mt-1">⚠️ Wallet address must not be empty</p>
                    )}
                  </div>
                </div>

                <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 text-[11px] text-amber-800 flex items-start space-x-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>
                    Verify designated cryptocurrency networks carefully before executing your transaction. Incorrectly routed funds cannot be recovered. Auto-verified after 3 on-chain confirmations.
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">Manual Bank Challan Transfer</span>
                <div className="space-y-2 text-xs text-slate-600 leading-normal">
                  <div className="flex space-x-3 items-start bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <span className="w-5 h-5 bg-navy text-gold text-[10px] font-semibold rounded-full flex items-center justify-center shrink-0 mt-0.5">1</span>
                    <span>Standard ledger fee layer processes matching PKR <b>5,000</b>. Settle transfer using HBL bank account reference to be provided to your email.</span>
                  </div>
                  <div className="flex space-x-3 items-start bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <span className="w-5 h-5 bg-navy text-gold text-[10px] font-semibold rounded-full flex items-center justify-center shrink-0 mt-0.5">2</span>
                    <span>Use your full registered <b>CNIC number</b> directly as the payment reference or statement memo.</span>
                  </div>
                  <div className="flex space-x-3 items-start bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <span className="w-5 h-5 bg-navy text-gold text-[10px] font-semibold rounded-full flex items-center justify-center shrink-0 mt-0.5">3</span>
                    <span>Upload a high definition screenshot of your bank transfer ticket or cash receipt down below.</span>
                  </div>
                </div>

                <input
                  id="receiptFileInput"
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onClick={(e) => { (e.target as HTMLInputElement).value = ''; }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) updateField("uploadedReceipt", file, setUploadedReceipt);
                  }}
                />

                <div
                  onClick={() => {
                    document.getElementById("receiptFileInput")?.click();
                  }}
                  className={`border-2 border-dashed rounded-xl p-6 transition-all text-center cursor-pointer ${
                    uploadedReceipt
                      ? "border-emerald-500 bg-emerald-50/20"
                      : errors.uploadedReceipt
                      ? "border-rose-500 bg-rose-50/10 hover:bg-rose-50/20"
                      : "border-slate-200 hover:border-navy bg-slate-50 hover:bg-slate-100"
                  }`}
                >
                  <div className="w-8 h-8 bg-slate-200 text-slate-500 rounded-full flex items-center justify-center mx-auto mb-2 text-xs font-bold">
                    <Image className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs font-semibold text-slate-800">Challan / Deposit Receipt Image <span className="text-red-500">*</span></h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">JPG, PNG or PDF (max 5MB limit)</p>
                  {uploadedReceipt ? (
                    <div className="mt-2 flex flex-col items-center">
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full inline-block border border-emerald-200 font-semibold max-w-full truncate">
                        {uploadedReceipt.name} ({(uploadedReceipt.size / (1024 * 1024)).toFixed(1)} MB) ✓
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          updateField("uploadedReceipt", null, setUploadedReceipt);
                        }}
                        className="text-[9px] text-rose-500 hover:text-rose-700 font-semibold mt-1 cursor-pointer block hover:underline"
                      >
                        Remove file
                      </button>
                    </div>
                  ) : (
                    <div>
                      <span className="text-[10px] text-navy font-semibold mt-2 inline-block">Click to upload transfer ticket</span>
                      {errors.uploadedReceipt && (
                        <p className="text-rose-600 text-[10px] font-semibold mt-1">⚠️ {errors.uploadedReceipt}</p>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-705 mb-1">Bank Reference / Transaction ID <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    placeholder="E.g. FT892301981"
                    value={bankRef}
                    onChange={(e) => updateField("bankRef", e.target.value, setBankRef)}
                    className={`w-full bg-slate-50 border rounded-md px-3 py-2 text-xs focus:outline-none transition-colors ${
                      errors.bankRef ? "border-rose-500 bg-rose-50/10 focus:border-rose-500" : "border-slate-200 focus:border-navy"
                    }`}
                  />
                  {errors.bankRef && (
                    <p className="text-rose-600 text-[10px] font-semibold mt-1">⚠️ Bank reference must not be empty</p>
                  )}
                </div>
              </div>
            )}

            <div className="border-t border-slate-100 pt-5 mt-6 flex justify-between items-center text-xs">
              <button
                onClick={() => changeStep(3)}
                className="flex items-center space-x-1.5 px-4 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-md font-semibold"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <span className="text-slate-400 font-medium">Page 4 of 5</span>
              <button
                onClick={checkPaymentAndGo}
                className="bg-navy hover:bg-navy-dark text-gold font-semibold py-2.5 px-6 rounded-md transition flex items-center space-x-1"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 5: REVIEW */}
      {step === 5 && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="bg-navy p-5 text-white flex items-center space-x-3">
            <CheckSquare className="w-5 h-5 text-gold" />
            <div>
              <h3 className="font-bold text-sm tracking-tight">Review & Legal Declarations</h3>
              <p className="text-[10px] text-slate-300 mt-0.5">Please evaluate all information entries before final attestation query dispatch.</p>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Identity Grid */}
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">Student Particulars Details</span>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-1 rounded-xl border border-slate-200 overflow-hidden font-medium text-xs">
                <div className="bg-slate-50 p-2.5 border-b border-r border-slate-200">
                  <span className="text-[9px] text-slate-400 uppercase tracking-wide block">Full Name</span>
                  <span className="text-slate-800">{fullName}</span>
                </div>
                <div className="bg-slate-50 p-2.5 border-b border-r border-slate-200">
                  <span className="text-[9px] text-slate-400 uppercase tracking-wide block">Father's name</span>
                  <span className="text-slate-800">{fatherName}</span>
                </div>
                <div className="bg-slate-50 p-2.5 border-b border-slate-200">
                  <span className="text-[9px] text-slate-400 uppercase tracking-wide block">CNIC Number</span>
                  <span className="text-slate-850 font-mono">{cnic}</span>
                </div>
                <div className="bg-slate-50 p-2.5 border-r border-slate-200">
                  <span className="text-[9px] text-slate-400 uppercase tracking-wide block">Official Email</span>
                  <span className="text-slate-800 truncate">{email}</span>
                </div>
                <div className="bg-slate-50 p-2.5 border-r border-slate-200">
                  <span className="text-[9px] text-slate-400 uppercase tracking-wide block">Address Details</span>
                  <span className="text-slate-800 truncate">{address}</span>
                </div>
                <div className="bg-slate-50 p-2.5">
                  <span className="text-[9px] text-slate-400 uppercase tracking-wide block">Attestation Purpose</span>
                  <span className="text-slate-800 capitalize">{purpose} {destination && `(${destination})`}</span>
                </div>
              </div>
            </div>

            {/* Document Badges */}
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">Authenticated Upload Logs</span>
              <div className="flex flex-wrap gap-2 text-[11px] font-medium text-slate-600">
                <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 font-semibold px-2.5 py-1 rounded-md flex items-center space-x-1">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span className="max-w-[180px] truncate">CNIC Front: {uploadedCnicFront?.name || "Done"}</span>
                </span>
                <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 font-semibold px-2.5 py-1 rounded-md flex items-center space-x-1">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span className="max-w-[180px] truncate">CNIC Back: {uploadedCnicBack?.name || "Done"}</span>
                </span>
                <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 font-semibold px-2.5 py-1 rounded-md flex items-center space-x-1">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span className="max-w-[180px] truncate">Transcript: {uploadedTranscript?.name || "Done"}</span>
                </span>
                <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 font-semibold px-2.5 py-1 rounded-md flex items-center space-x-1">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span className="max-w-[180px] truncate">Marksheet: {uploadedMarksheet?.name || "Done"}</span>
                </span>
                <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 font-semibold px-2.5 py-1 rounded-md flex items-center space-x-1">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span className="max-w-[180px] truncate">Photo: {uploadedPhoto?.name || "Done"}</span>
                </span>
              </div>
            </div>

            {/* Payment Summary */}
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">Remittance Summary</span>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-1.5 font-medium">
                <div className="flex justify-between">
                  <span className="text-slate-400">Payment method</span>
                  <span>{paymentMethod === 'Crypto' ? `Cryptocurrency (${cryptoCurrency})` : "Manual bank challan"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Verification administrative fee</span>
                  <span>{paymentMethod === 'Crypto' ? "50 USDT" : "PKR 5,000"}</span>
                </div>
                {paymentMethod === 'Crypto' ? (
                  <div className="flex justify-between pt-1.5 border-t border-slate-200 font-mono text-[10px] text-slate-500 truncate">
                    <span>TX Hash: {txHash}</span>
                    <span>Validated ✓</span>
                  </div>
                ) : (
                  <div className="flex justify-between pt-1.5 border-t border-slate-200 text-[10px] text-slate-500">
                    <span>Reference: {bankRef}</span>
                    <span>Admin Check Required</span>
                  </div>
                )}
              </div>
            </div>

            {/* Acknowledge checkboxes */}
            <div className={`p-4 rounded-xl space-y-3 border transition-colors ${
              errors.decl1 || errors.decl2 || errors.decl3
                ? "bg-rose-50/10 border-rose-300 animate-pulse"
                : "bg-slate-100 border-slate-200"
            }`}>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Declarations of Authenticity <span className="text-red-500">*</span></span>
              
              <div className="space-y-1">
                <label className="flex items-start space-x-2.5 text-xs text-slate-650 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={decl1}
                    onChange={(e) => updateField("decl1", e.target.checked, setDecl1)}
                    className={`mt-0.5 rounded text-navy focus:ring-navy block ${
                      errors.decl1 ? "border-rose-500 focus:border-rose-500 ring-2 ring-rose-500/30" : "border-slate-300"
                    }`}
                  />
                  <span>I solemnly declare that all documents uploaded are genuine, and represent my actual academic history. <span className="text-red-500">*</span></span>
                </label>
                {errors.decl1 && (
                  <p className="text-rose-600 text-[10px] font-semibold pl-6">⚠️ This declaration is mandatory and must not be empty/unchecked</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="flex items-start space-x-2.5 text-xs text-slate-650 cursor-pointer font-medium text-slate-705">
                  <input
                    type="checkbox"
                    checked={decl2}
                    onChange={(e) => updateField("decl2", e.target.checked, setDecl2)}
                    className={`mt-0.5 rounded text-navy focus:ring-navy block ${
                      errors.decl2 ? "border-rose-500 focus:border-rose-500 ring-2 ring-rose-500/30" : "border-slate-300"
                    }`}
                  />
                  <span>I authorize the University Registrar and Higher Education Commission officers to check my central registrar logs if required. <span className="text-red-500">*</span></span>
                </label>
                {errors.decl2 && (
                  <p className="text-rose-600 text-[10px] font-semibold pl-6">⚠️ This authorization is mandatory and must not be empty/unchecked</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="flex items-start space-x-2.5 text-xs text-slate-650 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={decl3}
                    onChange={(e) => updateField("decl3", e.target.checked, setDecl3)}
                    className={`mt-0.5 rounded text-navy focus:ring-navy block ${
                      errors.decl3 ? "border-rose-500 focus:border-rose-500 ring-2 ring-rose-500/30" : "border-slate-300"
                    }`}
                  />
                  <span>I understand that providing altered or fake files will lead to permanent academic bans under Islamic Republic of Pakistan laws. <span className="text-red-500">*</span></span>
                </label>
                {errors.decl3 && (
                  <p className="text-rose-600 text-[10px] font-semibold pl-6">⚠️ This confirmation is mandatory and must not be empty/unchecked</p>
                )}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-5 mt-6 flex justify-between items-center text-xs">
              <button
                onClick={() => changeStep(4)}
                className="flex items-center space-x-1.5 px-4 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-md font-semibold"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <span className="text-slate-400 font-medium">Page 5 of 5</span>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="bg-gold text-navy-dark hover:bg-gold-dark hover:text-white font-bold py-2.5 px-6 rounded-md transition shadow-md flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
              >
                <Award className="w-4 h-4 shrink-0" />
                <span>{submitting ? "Anchoring Request..." : "Submit to Ledger"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 6: SUCCESS */}
      {step === 6 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-md animate-fade-in">
          <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 font-bold" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Application Submitted Successfully!</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-2 leading-relaxed">
            Your attestation request is currently queued in our registers. A secure confirmation copy and updates have been locked to your registered email container.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 max-w-sm mx-auto mt-6 flex justify-between items-center text-xs">
            <div className="text-left font-medium">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Application ID</span>
              <span className="font-mono text-navy font-semibold">{successAppId}</span>
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(successAppId);
                alert("ID copied!");
              }}
              className="text-navy flex items-center space-x-1 font-semibold text-[11px]"
            >
              <ClipboardCopy className="w-3.5 h-3.5 text-navy" />
              <span>Copy</span>
            </button>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-left max-w-sm mx-auto mt-6 text-xs text-slate-600">
            <h5 className="font-semibold text-slate-700 uppercase tracking-widest text-[9px] mb-2.5">What Happens Next:</h5>
            <div className="space-y-2 font-medium">
              <div className="flex items-start space-x-2">
                <span className="text-navy font-bold shrink-0 mt-0.5">•</span>
                <span>The OCR engine will immediately run image checks validating your transcript and identity.</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-navy font-bold shrink-0 mt-0.5">•</span>
                <span>University Liaison and Verification Officers perform multi-tier auditing review.</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-navy font-bold shrink-0 mt-0.5">•</span>
                <span>Digital degree generation is finalized and anchored statically inside Ethereum Sepolia.</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-navy font-bold shrink-0 mt-0.5">•</span>
                <span>Official PDF + embedded verification QR is delivered securely to your device.</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 mt-8 max-w-md mx-auto justify-center text-xs">
            <button
              onClick={() => setView("student-dashboard")}
              className="bg-navy hover:bg-navy-dark text-gold font-semibold py-3 px-6 rounded-md shadow-sm transition flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Go to Dashboard</span>
            </button>
            <button
              onClick={() => {
                const receiptText = `========================================================================
                      IQRA UNIVERSITY DEGREE ATTESTATION
                           OFFICIAL PAYMENT RECEIPT
========================================================================
Receipt Date: ${new Date().toLocaleDateString()}
Audit Ref: REC-${Math.floor(100000 + Math.random() * 899999)}
Application ID: ${successAppId || "Awaiting Allocation"}
Student Name: ${fullName}
Father's Name: ${fatherName}
CNIC Number: ${cnic}
Academic Degree: BS Computer Science
Registered Email: ${email}
------------------------------------------------------------------------
PAYMENT INFORMATION
------------------------------------------------------------------------
Method: ${paymentMethod}
Amount Generated: ${paymentMethod === 'Crypto' ? "50 USDT" : "PKR 5,000"}
Payment Status: Verified / Settled
Security Hash/Reference: ${paymentMethod === 'Crypto' ? txHash : bankRef}
Network Anchor: ERC-20 Ledger Engine
------------------------------------------------------------------------
This receipt serves as proof of payment and dossier submission.
The multi-agent validation suite has locked this application for processing.
Keep this receipt copy for your records.
========================================================================`;
                const blob = new Blob([receiptText], { type: "text/plain;charset=utf-8" });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = `Iqra_Attestation_Receipt_${successAppId || "draft"}.txt`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
              }}
              className="border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold py-3 px-6 rounded-md transition flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Ledger Receipt</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
