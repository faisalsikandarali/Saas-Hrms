<div align="center">

# ⚡ HREVIA-X (EVIA-X)
### Next-Generation Multi-Tenant SaaS HRMS & AI Biometric Platform

[![React](https://img.shields.io/badge/Frontend-React%2018%20%7C%20Vite%205-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Python](https://img.shields.io/badge/Biometrics-Python%20%7C%20FastAPI-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://fastapi.tiangolo.com/)
[![OpenCV](https://img.shields.io/badge/Computer_Vision-YuNet%20%2B%20SFace%20128--d-5C3EE8?style=for-the-badge&logo=opencv&logoColor=white)](https://opencv.org/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB%20Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Gemini AI](https://img.shields.io/badge/AI_Copilot-Google%20Gemini%20Flash-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

<p align="center">
  <strong>Enterprise-grade Multi-Tenant B2B SaaS Human Resource Management System with Deep-Learning Contactless Face Biometrics, Automated Attendance Engine, EVIA-X Gemini AI Copilot, and Complete Payroll Lifecycle.</strong>
</p>

[Quick Start](#-quick-start-one-click) • [Features](#-core-features) • [System Architecture](#-system-architecture) • [Gemini AI Configuration](#-gemini-ai-copilot-keys-setup) • [Demo Credentials](#-demo-accounts--credentials) • [API Sitemap](#-api-endpoints-reference)

---

</div>

## 📌 Executive Overview

**HREVIA-X** is an enterprise-ready, cloud-native Human Resource Management System built to bridge the gap between traditional manual HR workflows and modern automated workplace operations. 

Featuring **OpenCV YuNet + SFace (128-d Metric Learning)** for ultra-fast (<500ms) contactless facial attendance, a **Multi-Tenant SaaS Engine** supporting organizational isolation, and **EVIA-X (Gemini AI Copilot)** for natural language workforce telemetry, HREVIA-X provides a 360-degree digital command hub for organizations of any scale.

---

## 🚀 Quick Start (One-Click Setup)

For Windows environments, the repository includes automated batch scripts that configure and start all services in one click.

### 1. One-Click Installation
Double click **`install.bat`** in the root directory (or run in terminal):
```bat
install.bat
```
> **What this does:**
> - Automatically checks **Node.js** and **Python** installations.
> - Installs backend Express dependencies (`npm install`).
> - Installs frontend React dependencies (`npm install`).
> - Installs Python Face Scan AI dependencies (`pip install -r requirements.txt`).

### 2. Configure Gemini AI Keys
Open **`gemini_keys.js`** in the root folder and paste your free Google Gemini API key:
```javascript
module.exports = {
  GEMINI_MODEL: 'gemini-1.5-flash',
  GEMINI_API_KEYS: [
    "AIzaSyYourGeminiApiKeyHere..."
  ]
};
```
*(Multi-key rotation and automatic failover on rate-limits are supported out-of-the-box).*

### 3. One-Click Launch
Double click **`start.bat`** (or `start_all.bat`):
```bat
start.bat
```

All 3 service servers will launch in dedicated background terminals:
| Service | URL | Purpose |
| :--- | :--- | :--- |
| **Frontend Web App** | `http://localhost:5173` | React 18 + Vite 5 Interactive UI |
| **Backend REST API** | `http://localhost:5000` | Node.js Express Gateway & Business Logic |
| **Face Scan Microservice** | `http://localhost:8001` | Python FastAPI + OpenCV YuNet & SFace |

---

## 🎯 Core Features

### 1. 📷 Contactless Face Biometric Attendance (YuNet + SFace 128-d)
* **Single-Time HR Self-Enrollment Link:** HR generates a unique, secure enrollment URL for each employee. Employees register their face anchors only once with multi-angle verification (Frontal 0°, Left 15°, Right 15°).
* **Dual Action Detection:** First morning scan marks **Check-In**; evening scan marks **Check-Out** with intelligent overtime computation.
* **Rapid Biometric Verification:** Sub-500ms latency with 128-dimensional metric feature embedding comparison. Rejects photos/spoofs and foreign faces with strict cosine similarity calibration (`>= 0.38`).
* **Smart UI Feedback:** Attendance table displays real-time `Checked Out` badges, calculated working hours (`1 min`, `45 min`, `8.5h`), and late arrival telemetry.

### 2. 🏢 True Multi-Tenant SaaS Engine
* **Organization Scoping:** Complete database and data isolation across tenants using MongoDB object references.
* **SaaS Tier Management:** Starter, Professional, and Enterprise subscription packages with configurable employee seat limits.
* **Company Switcher:** Super Admin dashboard allows switching between organizations with live telemetry sync.

### 3. 🤖 EVIA-X Gemini AI Workforce Copilot
* **Multi-Key Auto-Rotation Pool:** Supports multiple free/paid Gemini API keys with automatic round-robin switching and instant 429 failover.
* **Workforce Intelligence:** Query department headcounts, attrition patterns, pending leave approvals, and employee performance in natural language.
* **Automated Policy Drafting:** Generate company policies, job descriptions, and warning letters in seconds.

### 4. 👥 6 Dedicated Role-Based Command Dashboards
* **Super Admin Portal:** Global platform metrics, organization subscriptions, SaaS revenue, demo lead CRM, and audit logs.
* **Company Admin Dashboard:** Department hierarchies, branch locations, designation matrix, and seat allocation.
* **HR Manager Portal:** Employee lifecycle directory, 1-click biometric link generator, shift scheduler, and leave approval hub.
* **Department Manager View:** Team attendance velocity, performance reviews, and shift approvals.
* **Payroll & Finance Engine:** Salary calculation, allowances, tax deductions, overtime multipliers, and PDF payslip generator.
* **Employee Command Hub:** Live personal duty status, contactless Face Check-In/Out drawer, leave applications, and monthly payslips.

---

## 📐 System Architecture

```
                                 ┌─────────────────────────────────┐
                                 │       CLIENT WEB BROWSER        │
                                 │  React 18 + Vite 5 (Port 5173)  │
                                 └───────────────┬─────────────────┘
                                                 │
                                 HTTPS REST / JWT Authenticated
                                                 │
                                                 ▼
                                 ┌─────────────────────────────────┐
                                 │       NODE.JS EXPRESS API       │
                                 │      Gateway (Port 5000)        │
                                 └──────┬──────────────────┬───────┘
                                        │                  │
                ┌───────────────────────┘                  └──────────────────────┐
                ▼                                                                 ▼
┌─────────────────────────────────┐                             ┌─────────────────────────────────┐
│     MONGODB ATLAS CLUSTER       │                             │     PYTHON FASTAPI SERVICE      │
│  Multi-Tenant Isolated Storage  │                             │   Deep Learning (Port 8001)     │
│  • Organizations & Tenancy      │                             │   • YuNet Face Detector (ONNX)  │
│  • Employees & Face Profiles    │                             │   • SFace 128-d Recognizer      │
│  • Attendance & Shifts          │                             │   • Metric Cosine & L2 Match    │
│  • Payroll & Audit Logs         │                             └─────────────────────────────────┘
└─────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────┐
│     GOOGLE GEMINI AI API        │
│   EVIA-X Copilot Multi-Key      │
│   Flash 1.5 / 2.0 Rotation Pool │
└─────────────────────────────────┘
```

---

## 🔑 Gemini AI Copilot Keys Setup

HREVIA-X features a unified root configuration file: **[`gemini_keys.js`](gemini_keys.js)**.

Add as many Gemini API keys as you like into the array:
```javascript
// gemini_keys.js
module.exports = {
  GEMINI_MODEL: 'gemini-1.5-flash',
  GEMINI_API_KEYS: [
    "AIzaSyKey1...",
    "AIzaSyKey2...",
    "AIzaSyKey3..."
  ]
};
```
* **Why Multi-Key?** Google AI Studio provides generous free-tier requests per minute. By providing 2 or more keys, the backend balances requests across keys and automatically skips any key experiencing rate limits.

---

## 👥 Demo Accounts & Credentials

The database comes pre-seeded with multi-role accounts for testing:

| Role | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `super_admin@hrms.com` | `password123` | Global Platform & Tenant Controller |
| **Company Admin** | `company_admin@hrms.com` | `password123` | Organization Executive Hub |
| **HR Manager** | `hr_manager@hrms.com` | `password123` | Full HR, Biometrics & Employee Directory |
| **Employee** | `employee@hrms.com` | `password123` | Personal Command Hub & Face Attendance |
| **Dept Manager** | `dept_manager@hrms.com` | `password123` | Department Approvals & Team Metrics |
| **Payroll Finance**| `payroll_finance@hrms.com`| `password123` | Payslips, Deductions & Taxes |

---

## 📁 Directory Structure

```
Hrms  Fyp 8th/
├── install.bat                     # One-click automated dependency installer
├── start.bat                       # One-click platform launcher
├── start_all.bat                   # Multi-terminal server runner with IP detection
├── gemini_keys.js                  # Centralized Gemini AI API keys pool
├── API_CONNECTION_STATUS.md        # API connectivity diagnostic matrix
├── FYP_VIVA_PREPARATION_GUIDE.md   # Comprehensive FYP defense guide (English)
├── FYP_VIVA_PREPARATION_GUIDE_ROMAN_URDU.md # FYP defense guide (Roman Urdu)
│
├── backend/                        # Node.js + Express API Gateway
│   ├── server.js                   # Entry point (Port 5000)
│   ├── package.json
│   ├── src/
│   │   ├── controllers/            # Attendance, Face, Employee, Payroll, AI, SaaS
│   │   ├── models/                 # Mongoose schemas with multi-tenant isolation
│   │   ├── routes/                 # Express API routes
│   │   ├── middleware/             # JWT auth, tenant scoping, seat-limit enforcement
│   │   └── services/               # Gemini AI engine, Face biometric algorithms
│   └── scripts/                    # Database migration & utility scripts
│
├── frontend/                       # React 18 + Vite 5 Single Page Application
│   ├── index.html
│   ├── vite.config.js              # Port 5173 configuration & proxy
│   └── src/
│       ├── App.jsx                 # Route navigation & role-based route guards
│       ├── components/             # Face Attendance Drawer, AI Copilot Widget, Loaders
│       ├── pages/
│       │   ├── Dashboards/         # Super Admin, Company Admin, HR, Employee
│       │   ├── AttendanceManagement.jsx # Real-time attendance ledger with Face buttons
│       │   ├── SelfFaceEnrollment.jsx   # 3-angle mobile-grade enrollment page
│       │   ├── EmployeeManagement.jsx   # Employee directory with Face Link generator
│       │   ├── LeaveManagement.jsx      # Leave application & approval ledger
│       │   └── PayrollManagement.jsx    # Salary calculation & payslip generator
│       └── services/               # Axios API client integrations
│
└── face-scan/                      # Python FastAPI Biometric Microservice
    ├── app.py                      # FastAPI server (Port 8001)
    ├── face_recognition_service.py # YuNet detection + SFace 128-d metric matching
    ├── requirements.txt            # OpenCV, FastAPI, Uvicorn, NumPy
    ├── face_database.json          # High-speed local biometric vector cache
    └── models/
        ├── face_detection_yunet.onnx     # Lightweight CNN face detector
        └── face_recognition_sface.onnx   # 128-d deep facial recognition model
```

---

## 🔌 API Endpoints Reference

### 🔐 Authentication (`/api/auth`)
* `POST /api/auth/login` - Authenticate user & issue JWT bearer token
* `GET  /api/auth/me` - Fetch currently logged in user profile & permissions

### 📷 Face Biometrics & Attendance (`/api/face`)
* `POST /api/face/attendance` - Dual check-in / check-out biometric scan
* `POST /api/face/enroll-link` - Generate secure 1-time self-enrollment link
* `GET  /api/face/verify-token/:token` - Verify enrollment token validity
* `POST /api/face/self-enroll/:token` - Multi-sample anchor enrollment (3-angle)

### ⏱️ Attendance Management (`/api/attendance`)
* `GET  /api/attendance` - Paginated attendance records (tenant-scoped)
* `GET  /api/attendance/today` - Today's live status for logged-in employee
* `GET  /api/attendance/summary` - Aggregate metrics for dashboard cards
* `GET  /api/attendance/export` - Export attendance data to CSV

### 🤖 EVIA-X Gemini AI Copilot (`/api/ai-copilot`)
* `POST /api/ai-copilot/query` - Natural language query with multi-key failover
* `GET  /api/ai-copilot/status` - Multi-key rotation pool health & available keys

---

## 🎓 Academic Defense & FYP Reference

For students and evaluators preparing for the final FYP viva defense, complete preparation materials are included in this repository:
- **English Defense Guide:** [`FYP_VIVA_PREPARATION_GUIDE.md`](FYP_VIVA_PREPARATION_GUIDE.md)
- **Roman Urdu Defense Guide:** [`FYP_VIVA_PREPARATION_GUIDE_ROMAN_URDU.md`](FYP_VIVA_PREPARATION_GUIDE_ROMAN_URDU.md)
- **Executive Defense PDF:** [`HREVIA_X_FYP_VIVA_DEFENSE_GUIDE.pdf`](HREVIA_X_FYP_VIVA_DEFENSE_GUIDE.pdf)

---

## 📄 License
This project is licensed under the MIT License. Built with ❤️ for enterprise workforce modernization.
