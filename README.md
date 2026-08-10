# FlowCapital – Full-Stack Fintech Platform

A full-stack invoice financing platform with a **Next.js frontend**, **Node.js/Express backend**, **Supabase Database & Auth**, and **Python AI microservice**.

---

## 📋 Prerequisites

- **Node.js** (v18+)
- **Python** (3.10+)
- **Supabase Account** (Cloud or Self-hosted)

---

## 🚀 How to Run the Project

You need **3 terminals** open. Follow the steps below in order.

---

### Terminal 1 – AI Risk Scoring Service (Python)

```powershell
cd flowcapital-backend/ai-service

# Create virtual env (first time only)
python -m venv venv
.\venv\Scripts\activate

# Install dependencies (first time only)
pip install -r requirements.txt

# Start the AI service
python main.py
```

The AI service runs at **http://localhost:8000**

---

### Terminal 2 – Backend API (Node.js / Express / Supabase)

```powershell
# Navigate to the backend folder
cd flowcapital-backend

# Install dependencies (first time only)
npm install

# Start the backend API server
npm run dev
```

The backend runs at **http://localhost:5000**

---

### Terminal 3 – Frontend (Next.js)

```powershell
# Navigate to the frontend folder
cd flowcapital

# Install dependencies (first time only)
npm install

# Start the frontend dev server
npm run dev
```

The frontend runs at **http://localhost:3000**

---

## 🔗 Service URLs Summary

| Service            | URL                        |
|--------------------|----------------------------|
| 🌐 Frontend        | http://localhost:3000       |
| ⚙️ Backend API     | http://localhost:5000       |
| 🤖 AI Service      | http://localhost:8000       |
| ⚡ Supabase Backend| https://<project-id>.supabase.co |

---

## 📁 Project Structure

```
flow_capital/
├── flowcapital/              ← Frontend (Next.js + TailwindCSS)
│   ├── src/
│   │   ├── app/              ← Pages & routing
│   │   └── components/       ← Reusable UI components
│   └── package.json
│
├── flowcapital-backend/      ← Backend (Express + Supabase + TypeScript)
│   ├── src/
│   │   ├── controllers/      ← Business logic (Supabase Client queries)
│   │   ├── routes/           ← API endpoints
│   │   └── server.ts         ← Entry point
│   ├── ai-service/           ← Python AI microservice
│   │   └── main.py
│   └── package.json
│
├── REQUIREMENTS.md           ← Complete requirements guide
└── README.md                 ← You are here
```

---

## 🛑 Common Issues

| Problem | Solution |
|---------|----------|
| `SUPABASE_URL is missing` | Ensure `SUPABASE_URL` & `SUPABASE_ANON_KEY` are set in `flowcapital-backend/.env` |
| `Connection refused on localhost:5000` | Verify `flowcapital-backend` is running with `npm run dev` |
| `Python module not found` | Run `pip install -r requirements.txt` in root or `ai-service/` |