# 🇮🇳 BharatOps AI — Enterprise Business OS

An **AI-powered enterprise operations platform** designed specifically for Indian businesses. BharatOps AI integrates CRM, HRMS, Finance (GST/TDS), Project Management, and Customer Support into a unified OS powered by **Google Gemini AI**.

![BharatOps AI Dashboard](https://img.shields.io/badge/BharatOps-AI%20Platform-FF9933?style=for-the-badge&logo=google&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Build-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

---

## ✨ Features

- 📊 **Executive Dashboard** — Real-time KPIs in Indian Rupees (₹, Lakhs & Crores)
- 🏢 **CRM Portal** — Manage enterprise accounts like Tata, Reliance, HDFC, Aditya Birla
- 👥 **HRMS Workspace** — PF, ESI, TDS payroll compliance and recruitment tracking
- 💰 **Finance & GST Ledger** — GSTR-1, GSTR-3B reconciliation, TDS filings, Tally ERP sync
- 📁 **Project Deliveries** — Track GST e-invoice integrations and partner portal milestones
- 🎧 **Customer Support** — E-way bill helpdesk, priority queue, SLA tracking
- 📄 **Compliance Reports** — PDF/CSV board pack generator with Indian business formats
- 🤖 **Automation Center** — AI-powered invoice reconciliation workflows
- 🧠 **AI Assistant** — Chat with Gemini AI for business insights, risk analysis, and workflows
- ⚙️ **Settings** — Configure Gemini API key, roles, audit logs, integrations

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/kondakeerthireddy650-ctrl/BharatOps-AI.git
cd BharatOps-AI
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure Gemini API Key (Optional)
You can either:
- Set it as an environment variable: create `.env.local` with:
  ```
  VITE_GEMINI_API_KEY=your_google_ai_studio_key_here
  ```
- Or enter it directly in the app's **Settings → Gemini API Configuration** panel (stored in browser localStorage)

> **Note:** Without an API key, the app runs in **Simulation Mode** with pre-built intelligent responses.

### 4. Start development server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 5. Build for production
```bash
npm run build
```

---

## 🛠 Tech Stack

| Technology | Purpose |
|---|---|
| **React 18** | UI framework |
| **TypeScript** | Type-safe code |
| **Vite** | Build tooling |
| **Tailwind CSS v3** | Indian-themed styling (saffron/green palette) |
| **React Router DOM** | Client-side navigation |
| **Recharts** | Revenue, compliance, and productivity charts |
| **Lucide React** | Icons |
| **Google Gemini 2.5 Flash** | AI intelligence layer |

---

## 🇮🇳 Indian Business Features

- **GST Compliance** tracking (GSTR-1, GSTR-3B, E-invoicing)
- **TDS/PF/ESI** auto-calculations
- **Indian Rupee (₹)** formatting with Lakhs & Crores
- **Tally ERP** integration workflows
- **E-way Bill** generation helpdesk
- Indian enterprise accounts (Tata, Reliance, HDFC, Mahindra, Aditya Birla, Haldiram)

---

## 📸 Screenshot Highlights

| Section | Description |
|---|---|
| Dashboard | Executive KPIs in INR with live health score |
| Finance | GST reconciliation & AR tracking |
| Automation | Invoice overdue AI workflow with email drafts |
| AI Assistant | Interactive Gemini-powered chat copilot |
| Settings | API key manager with live/simulation mode |

---

## 📄 License

MIT License — Free to use, modify, and distribute.

---

> Built with ❤️ for Indian enterprises by BharatOps AI
