# ClaimEase — Web Portal (React 19 / Vite 8 / Tailwind v4)

The **ClaimEase Web Portal** is the responsive management dashboard for **System Admins, Claims Managers, Claims Officers, Approved Garages, Field Officers, and Policyholders** — hosted live on Azure Static Web Apps at **[https://claim.dsrzone.com](https://claim.dsrzone.com)**.

- **Backend Repository:** [`Claim-Ease-backend`](https://github.com/damith-sandunika/Claim-Ease-backend)
- **Mobile App Repository:** [`Claim-Ease-mobileApp`](https://github.com/damith-sandunika/Claim-Ease-mobileApp)

---

## How the Web Portal Works (Role-Based Workspaces)

| Role | Key Capabilities |
| --- | --- |
| **System Admin** | Manage Policies (with 4-angle `FRONT/REAR/LEFT/RIGHT` vehicle baseline photos), Policyholders & Staff (with profile avatars), Approved Garages, Approval Rules, Master Data, 8 Printable Document Layouts, SMS/Email Templates (120-char live counter), and Dynamic Settings (SMSGo, SMTP, AI). |
| **Claims Officer** | Auto-focused step-by-step Claim Review, Field Officer dispatch, Garage estimate invitations & side-by-side comparison, **AI Quote Fairness Auditor**, Policies/Policyholders/Garages directories, Analytics & Reports, Notification Logs. |
| **Claims Manager** | Tiered Approval Queue, Suspicious Claims Investigation Queue, **AI Fraud Risk Score & Executive Brief**, Analytics & CSV Reports, Audit Logs, Directories. |
| **Field Officer** | Assigned accident dashboard with Vehicle Identity Hero Banner, 4-step inspection form, 4-angle damaged photo uploads, **Inspect with AI** (Before-vs-After pixel-aligned damage markers + 1-tap Auto-Fill + manual missed parts), and printable inspection reports. |
| **Approved Garage** | Pending quote requests, redesigned **Quotation Studio** (vehicle photo, Field Officer damage scope, accident photo lightbox, itemized Parts/Labor/Paint breakdown, sticky Grand Total), and **Final Repair Bill** submission with live variance meter. |
| **Policyholder** | View active policies, report accidents with interactive GPS map picker, track live claim progress, and print settlement vouchers. |

---

## Key Frontend Highlights

- **PDPA-2022 Zero-PII AI Visual Overlay (`AiAssistantPanel.jsx`):** Displays Policy Original (Before) vs Accident (After) photos side-by-side at exact natural aspect ratio with clickable numbered red/amber damage bounding boxes and Sri Lanka 2026 LKR part estimates.
- **Performance & Chunking:** Route-level `React.lazy` code-splitting + Vite `manualChunks` (`vendor-react`, `vendor-charts`, `vendor-maps`, `vendor-forms`, `vendor-icons`) keeping initial JS compact (`~103 kB` gzipped), plus automatic stale-chunk recovery after new Azure deployments.
- **Production Resilience:** Top-level React `ErrorBoundary`, Axios timeout & global error handling, server-side pagination, and printable document studio.

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure API endpoint in .env
# VITE_API_BASE_URL=https://claimease-rg-ggb0c8fwapfhf3bs.centralindia-01.azurewebsites.net/api/v1

# 3. Start Vite dev server
npm run dev

# 4. Production build
npm run build
```

## Deployment
Automatically built and deployed to **Azure Static Web Apps** via GitHub Actions on every push to `development`.
