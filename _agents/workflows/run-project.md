---
description: How to run the entire FlowCapital project (Supabase Backend)
---

// turbo-all

Follow these steps to start all components. Each section runs in a separate terminal.

---

## 🗄️ BACKEND & AI

### Step 1 — Start AI Service
```powershell
cd flowcapital-backend/ai-service
python main.py
```

### Step 2 — Start Backend API
```powershell
cd flowcapital-backend
npm run dev
```

---

## 🌐 FRONTEND

### Step 3 — Start Frontend
```powershell
cd flowcapital
npm run dev
```

---

## ✅ Verify

The system will be accessible at:
- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend API: [http://localhost:5000](http://localhost:5000)
- AI Service: [http://localhost:8000](http://localhost:8000)
- Supabase Dashboard: https://supabase.com/dashboard
