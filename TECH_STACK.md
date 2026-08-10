# FlowCapital — Complete Technology Stack

This document presents a comprehensive, structured overview of the entire technology stack powering the **FlowCapital** Full-Stack Invoice Financing & Autonomous Supply Chain Liquidity Platform.

---

## 🌐 1. Frontend Architecture (`flowcapital/`)

The frontend is built as a high-performance, reactive single-page application using Next.js 16 and React 19.

| Category | Technology / Library | Version | Description & Purpose |
|---|---|---|---|
| **Core Framework** | **Next.js** (App Router) | `16.2.3` | React framework with Turbopack, SSR, dynamic routing, and server optimization |
| **UI Library** | **React** & **React DOM** | `19.2.4` | Component-based UI library with hooks and modern state management |
| **Language** | **TypeScript** | `^5.0.0` | Strict static typing for frontend codebase |
| **Styling Engine** | **Tailwind CSS** | `^4.0.0` | Utility-first CSS framework for modern, responsive UI design |
| **Class Composition** | `clsx` & `tailwind-merge` | `^2.1.1` / `^3.5.0` | Conditional class name joining and Tailwind class conflict resolution |
| **Variant Utility** | **Class Variance Authority** | `^0.7.1` | Type-safe dynamic variant management for components |
| **UI Primitives** | **Base UI** & **Shadcn UI** | `^1.3.0` / `^4.2.0` | Accessible unstyled primitives and reusable design system components |
| **Icon System** | **Lucide React** | `^1.8.0` | Clean, modern SVG icon library |
| **Animations** | **Framer Motion** & `tw-animate-css` | `^12.38.0` | Smooth UI transitions, gesture handlers, and micro-animations |
| **Data Visualization** | **Recharts** | `^3.8.1` | Financial analytics, liquidity charts, and risk score graphs |
| **PDF & Image Export** | `jspdf`, `html2canvas`, `html-to-image` | `^4.2.1` / `^1.4.1` | Client-side invoice rendering, canvas conversion, and PDF generation |
| **Real-Time Client** | **Socket.IO Client** | `^4.8.3` | Real-time WebSocket connection to backend event bus |

---

## ⚙️ 2. Backend API Architecture (`flowcapital-backend/`)

The backend API is a Node.js / Express microservice written in TypeScript that interfaces directly with Supabase.

| Category | Technology / Library | Version | Description & Purpose |
|---|---|---|---|
| **Server Runtime** | **Node.js** | `v18.0.0+` | Asynchronous JavaScript/TypeScript runtime |
| **Web Framework** | **Express** | `^5.2.1` | RESTful HTTP web server |
| **Language** | **TypeScript** | `^6.0.2` | Strongly typed backend code compiled with `tsc` |
| **Execution Engine** | `ts-node` & `nodemon` | `^10.9.2` / `^3.1.14` | TypeScript execution and automatic live-reloading daemon |
| **Database & Auth Client** | **Supabase JS Client** | `^2.103.2` | Native Supabase client for PostgreSQL queries, Auth, and Storage |
| **Security & JWT** | `jsonwebtoken` & `bcrypt` | `^9.0.3` / `^6.0.0` | Stateless token issuance, request authentication, and bcrypt password hashing |
| **Schema Validation** | **Zod** | `^4.3.6` | Type-safe runtime schema parsing and request validation |
| **OCR & Document Extraction** | **Tesseract.js** & `pdf-parse` | `^7.0.0` / `^2.4.5` | Optical Character Recognition and invoice document text parsing |
| **Image Processing** | **Sharp** | `^0.34.5` | High-performance image resizing, format conversion, and optimization |
| **Multipart Uploads** | **Multer** | `^2.1.1` | Middleware for handling file uploads (`multipart/form-data`) |
| **API Documentation** | **Swagger UI Express** | `^5.0.1` | Interactive OpenAPI documentation hosted at `/api-docs` |
| **Email Gateway** | **Nodemailer** | `^8.0.5` | Transactional email delivery and corporate invitations |
| **Real-Time WebSockets** | **Socket.IO** | `^4.8.3` | Real-time event server emitting updates for invoices and payments |
| **Request Logging** | **Morgan** | `^1.10.1` | HTTP request logger middleware |

---

## 🤖 3. Python AI Risk Scoring Microservice (`ai-service/`)

The AI service runs as an independent Python microservice evaluating credit risk and analyzing GST sentiment.

| Category | Technology / Package | Version | Description & Purpose |
|---|---|---|---|
| **Language** | **Python** | `v3.10+` | Core programming language for AI microservice |
| **Web Framework** | **FastAPI** | `0.103.1` | Asynchronous Python REST API framework |
| **ASGI Web Server** | **Uvicorn** | `0.23.2` | High-performance ASGI server for FastAPI |
| **Data Validation** | **Pydantic** | `2.3.0` | Data validation and settings management using Python type annotations |
| **Risk Scoring Algorithm** | Custom Python NLP Engine | Internal | Evaluates quantitative buyer metrics, invoice amounts, and qualitative keyword NLP sentiment |

---

## ⚡ 4. Database & Cloud Platform

| Component | Technology | Description |
|---|---|---|
| **Database Engine** | **PostgreSQL** (v16) | Relational database hosted on Supabase Cloud |
| **Database Client** | `@supabase/supabase-js` | REST-based PostgreSQL query layer |
| **Authentication Engine** | **Supabase Auth** | User authentication and session control |
| **Cascade Behavior** | `ON DELETE CASCADE` | Configured foreign keys ensuring clean relational user deletions |

---

## 🔌 5. Third-Party Integrations & External APIs

| Provider / Service | Integration | Purpose |
|---|---|---|
| **Razorpay SDK** | `razorpay` (`^2.9.6`) | Payment gateway processing and invoice settlement |
| **RapidAPI** | GST Verification API | Corporate profile validation and GST return verification |
| **Gmail SMTP** | `smtp.gmail.com:587` | Transactional emails, contact form submissions, and invites |

---

## 📦 6. Deployment & Infrastructure Setup

| Infrastructure | Configuration File | Notes |
|---|---|---|
| **Render Cloud Deployment** | [render.yaml](file:///c:/Users/vinay/OneDrive/Attachments/Desktop/flow_capital/render.yaml) | Blueprint config for automated Node.js and Python deployment |
| **Netlify Deployment** | [netlify.toml](file:///c:/Users/vinay/OneDrive/Attachments/Desktop/flow_capital/netlify.toml) | Frontend build and deployment configuration |
| **Environment Configuration** | `.env` | Secured environment secrets (JWT, Supabase API keys, Razorpay keys) |
