# FlowCapital System & Dependency Requirements

This document details all hardware, runtime, software, database, and dependency requirements for running, developing, and deploying the **FlowCapital** Full-Stack Fintech Platform (100% Supabase Architecture).

---

## 🛠️ 1. Core System Prerequisites

| Component | Minimum Version Required | Recommended | Notes |
|---|---|---|---|
| **Node.js** | v18.0.0+ | v20.x LTS | Required for Frontend & Backend API |
| **npm** | v9.0.0+ | v10.x | Package manager |
| **Python** | v3.10+ | v3.11.x | Required for AI Risk Scoring Microservice |
| **Supabase** | Cloud / Self-hosted | Supabase Cloud | Database & Auth platform |

---

## 🚀 2. Commands to Run the Project

You will need **3 separate terminals** (or run services in background) to start the full stack:

### Terminal 1 — AI Risk Scoring Microservice (Python / FastAPI)
```powershell
# Navigate to AI service directory
cd flowcapital-backend/ai-service

# Install dependencies (first time only)
pip install -r requirements.txt

# Start the Python AI service (runs at http://localhost:8000)
python main.py
```

### Terminal 2 — Backend API Server (Node.js / Express / Supabase)
```powershell
# Navigate to backend directory
cd flowcapital-backend

# Install dependencies (first time only)
npm install

# Start the backend API server (runs at http://localhost:5000)
npm run dev
```

### Terminal 3 — Frontend Application (Next.js)
```powershell
# Navigate to frontend directory
cd flowcapital

# Install dependencies (first time only)
npm install

# Start Next.js development server (runs at http://localhost:3000)
npm run dev
```

---

## 🌐 Service URLs Summary

| Service | Local URL | Port |
|---|---|---|
| 🌐 **Frontend Application** | [http://localhost:3000](http://localhost:3000) | `3000` |
| ⚙️ **Backend API Server** | [http://localhost:5000](http://localhost:5000) | `5000` |
| 🤖 **AI Microservice** | [http://localhost:8000](http://localhost:8000) | `8000` |
| ⚡ **Supabase Backend** | `https://<project-id>.supabase.co` | HTTPS |

---

## 🐍 3. Python AI Microservice Requirements

Located in: `flowcapital-backend/ai-service/` & root `requirements.txt`

```txt
fastapi==0.103.1
uvicorn==0.23.2
pydantic==2.3.0
```

### Installation
```powershell
# From project root
pip install -r requirements.txt

# Or inside ai-service folder
cd flowcapital-backend/ai-service
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
```

---

## ⚙️ 4. Backend API Requirements (Node.js / Express / Supabase)

Located in: `flowcapital-backend/package.json`

### Core Dependencies
- `@supabase/supabase-js`: `^2.103.2` — Supabase Database & Auth Client
- `express`: `^5.2.1` — HTTP Web Server
- `bcrypt`: `^6.0.0` — Password Hashing
- `jsonwebtoken`: `^9.0.3` — Auth Token Management
- `multer`: `^2.1.1` — Multipart File Upload Handling
- `nodemailer`: `^8.0.5` — Transactional & Contact Emails
- `pdf-parse`: `^2.4.5` — Document Parsing
- `razorpay`: `^2.9.6` — Payment Gateway Integration
- `sharp`: `^0.34.5` — Image Processing
- `socket.io`: `^4.8.3` — WebSockets Engine
- `swagger-ui-express`: `^5.0.1` — API Documentation UI
- `tesseract.js`: `^7.0.0` — OCR Text Extraction
- `zod`: `^4.3.6` — Schema & Payload Validation

### Dev Dependencies
- `typescript`: `^6.0.2` — TypeScript Compiler
- `ts-node`: `^10.9.2` — TypeScript Execution Engine
- `nodemon`: `^3.1.14` — Live-reload Daemon
- `@types/express`, `@types/node`, `@types/cors`, `@types/jsonwebtoken`, `@types/bcrypt`

---

## 🌐 5. Frontend Requirements (Next.js / React)

Located in: `flowcapital/package.json`

### Core Dependencies
- `next`: `16.2.3` — Next.js App Router Framework
- `react`: `19.2.4` — UI Library
- `react-dom`: `19.2.4` — DOM Renderer
- `lucide-react`: `^1.8.0` — Icon Library
- `recharts`: `^3.8.1` — Financial & Data Visualizations
- `framer-motion`: `^12.38.0` — Animations & Transitions
- `@base-ui/react`: `^1.3.0` — Unstyled Accessible UI Primitives
- `tailwindcss`: `^4` — Utility-First Styling
- `class-variance-authority`: `^0.7.1` — Dynamic Component Variants
- `clsx`: `^2.1.1` & `tailwind-merge`: `^3.5.0` — Class Composition
- `html-to-image` / `html2canvas` / `jspdf`: Invoice Exporting & PDF Generation
- `socket.io-client`: `^4.8.3` — Real-Time Frontend WebSockets

---

## 🔑 6. Environment Variables Configuration

Copy variables into `flowcapital-backend/.env`:

```env
PORT=5000
JWT_SECRET="your-jwt-secret-key"

# Supabase Credentials (Required)
SUPABASE_URL="https://<project-id>.supabase.co"
SUPABASE_ANON_KEY="<your-anon-key>"

# SMTP Mail Settings
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"

# RapidAPI (GST Verification)
RAPIDAPI_KEY="<your-key>"
RAPIDAPI_HOST="gst-verification-api-get-profile-returns-data.p.rapidapi.com"
RAPIDAPI_URL="https://gst-verification-api-get-profile-returns-data.p.rapidapi.com/verify"

# Razorpay Integration
RAZORPAY_KEY_ID="<your-razorpay-key-id>"
RAZORPAY_KEY_SECRET="<your-razorpay-secret>"

# Admin Credentials
INITIAL_ADMIN_EMAIL="admin@flowcapital.finance"
INITIAL_ADMIN_PASSWORD="SecurePassword123!"
ADMIN_REGISTRATION_PASSKEY="FlowAdmin2026Secure!"
```

---

## 🚀 7. Quick Verification Commands

To verify that all services start cleanly:

```powershell
# 1. AI Service
cd flowcapital-backend/ai-service
python main.py

# 2. Backend API
cd flowcapital-backend
npm run dev

# 3. Frontend App
cd flowcapital
npm run dev
```
