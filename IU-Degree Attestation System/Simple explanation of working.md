# Simple Explanation of System Working

Here is a straightforward and simple overview of how this student registration and attestation system operates.

---

## 🚀 1. The Big Picture
The application is a **full-stack web application** comprising two main layers:
*   **The Frontend (Client-side)**: A conversational React interface that coordinates the user's registration steps, validates fields in real-time, displays helpful alert messages, handles file uploads, and gives instant feedback.
*   **The Backend (Server-side)**: An Express.js Node server that hosts API endpoints (like application submission checks), enforces secure server-side logic (like validating that emails belong to the `@iqra` domain), and serves the built web pages in production.

---

## 🎨 2. How the Frontend Works (Step-by-Step)
The student registration process is structured as a smooth, multi-step wizard to prevent user overwhelm:

1.  **Step 1: Account Setup / Portal Access** (Handled automatically)
2.  **Step 2: Personal & Academic Information**
    *   The student enters mandatory fields such as Full Name, Father's Name, CNIC, Date of Birth, official `@iqra` email address, Phone, and Address.
    *   **Mandatory Field Checking**: Every single input field is tracked. If any mandatory field is empty or contains an invalid format (e.g. an email lacking the `@iqra` domain signature), the system raises an alert, blocks progression to the next step, and displays a prominent warning indicator directly under the problematic field to guide the student.
3.  **Step 3: Document Uploads & Scanning**
    *   Students upload five mandatory academic and verification document layers: *CNIC Front, CNIC Back, Official Transcript PDF, Intermediate Marksheet, and Passport Photograph*.
    *   **OS File Integration**: Students click these modules to trigger their operating system's native filepicker. Upon file selection, the filename and computed size (MB) update instantly.
    *   Should any file be missing, clear validation errors appear beneath the empty containers, preventing progress until everything is completed.
4.  **Step 4: Payment Methods**
    *   The system offers both modern and traditional channels:
        *   **Crypto Mode**: Requires verification of the blockchain transaction hash and the student's wallet address.
        *   **Manual Bank Transfer**: Requires entering the bank-issued transaction ID and uploading a scan of the paid Challan receipt ticket.
    *   Dynamic checks prevent any submit actions if any option's input fields are incomplete.
5.  **Step 5: Declarations of Authenticity & Attestation**
    *   The final stage is a formal check of three legally-binding checkboxes. If unchecked, validation warnings appear, and the system denies final registration.
6.  **Step 6: Success Terminal**
    *   Displays a structured registration summary pane, tracking code, and download voucher options.

---

## 🖥️ 3. How the Backend Works
The backend is powered by **Express.js** written in **TypeScript** (`server.ts`):
*   **Production Packaging**: During the build phase, `esbuild` bundles the server-side code into a single high-performance file (`dist/server.cjs`). This resolves all dependency pathways immediately, maximizing cold-start performance in the cloud container.
*   **Dual Environment Routing**:
    *   **In Development**: It integrates Vite's developer mode middleware on port `3000` to stream real-time hot changes to the browser interface.
    *   **In Production**: It acts as a static server serving compiled files from the `dist/` directory on port `3000` with container-friendly ingress configuration (`0.0.0.0`).
*   **Secure API Core**: Proxies the storage and processes database structures locally for storing applications securely.
