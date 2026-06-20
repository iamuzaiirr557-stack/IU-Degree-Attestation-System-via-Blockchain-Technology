/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Student {
  email: string;
  name: string;
  fatherName: string;
  cnic: string;
  dob: string;
  phone: string;
  address: string;
}

export interface AgentLog {
  agent: string;
  phase: string;
  timestamp: string;
  action: string;
  details: string;
  status: 'Success' | 'Warning' | 'Failure';
}

export type ApplicationStatus =
  | 'Pending OCR'
  | 'OCR Exception'
  | 'ULO Review'
  | 'Final Approval'
  | 'Approved'
  | 'Rejected'
  | 'Revision Requested'
  | 'Agent 1: OCR Extraction'
  | 'Agent 2: Payment Matching'
  | 'Agent 3: Compliance Check'
  | 'Agent 4: Degree Generation'
  | 'Agent 5: Blockchain Anchoring'
  | 'Autonomous AI Pending';

export interface OCRData {
  extractedName?: string;
  extractedFatherName?: string;
  extractedCnic?: string;
  extractedCnicExpiry?: string;
  extractedDegree?: string;
  extractedGpa?: number;
  extractedTotalMarks?: number;
  extractedObtainedMarks?: number;
  extractedPercentage?: number;
  extractedPassingYear?: string;
  extractedRollNo?: string;
  extractedCampus?: string;
}

export interface PaymentData {
  method: 'Crypto' | 'Manual';
  txHash?: string;
  walletAddress?: string;
  network?: string;
  amount: string;
  status: 'Pending' | 'Verified' | 'Rejected';
  bankRef?: string;
  receiptImage?: string;
  timestamp: string;
}

export interface Application {
  id: string;
  studentName: string;
  fatherName: string;
  cnic: string;
  dob: string;
  email: string;
  phone: string;
  address: string;
  purpose: string;
  destinationCountry?: string;
  status: ApplicationStatus;
  documents: {
    cnicFront: string;
    cnicBack: string;
    transcript: string;
    intermediateMarksheet: string;
    passportPhoto: string;
  };
  ocrData: OCRData;
  ocrExceptions: string[];
  payment: PaymentData;
  agentLogs?: AgentLog[];
  degreeHash?: string;
  verifiedAt?: string;
  rejectionReason?: string;
  revisionNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  adminEmail: string;
  action: string;
  module: string;
  details: string;
  ipAddress: string;
  result: 'Success' | 'Failure';
}

export interface DegreeRecord {
  id: string;
  regNo: string;
  rollNo: string;
  studentName: string;
  fatherName: string;
  degreeTitle: string;
  programName: string;
  department: string;
  cgpa: number;
  passingYear: string;
  issueDate: string;
  campus: string;
  degreeHash?: string;
  status: 'Active' | 'Revoked';
}

export interface SystemSettings {
  universityName: string;
  maintenanceMode: boolean;
  requireMfa: boolean;
  ethNetwork: string;
  fabricChannel: string;
  attestationFeeCrypto: string;
  attestationFeeManual: string;
}

export interface PrivateBlock {
  blockNumber: number;
  timestamp: string;
  previousHash: string;
  hash: string;
  encryptedData: string;
  validatorSignature: string;
}

export interface PublicBlock {
  blockNumber: number;
  timestamp: string;
  txHash: string;
  previousHash: string;
  hash: string;
  degreeHash: string;
  transcriptHash: string;
  attestationHash: string;
}

