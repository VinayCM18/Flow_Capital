# Hosting FlowCapital on Vercel & Managing Data

This guide explains how data is managed when hosting **FlowCapital** on **Vercel** and provides step-by-step instructions for hosting your application.

---

## 🗄️ Where Can You See & Manage the Data Entered?

When you host FlowCapital on **Vercel**, Vercel hosts the web application and serverless function routes, while all persistent data (users, invoices, wallets, transactions, risk scores, investments, KYC docs) is stored and managed in two main places:

---

### 1. Supabase Cloud Dashboard (Primary Database Manager)

Since FlowCapital uses **Supabase (PostgreSQL)**, every piece of data entered by users is immediately synced to your cloud database project.

👉 **Access Link**: [https://supabase.com/dashboard](https://supabase.com/dashboard)

#### What You Can Do in Supabase Dashboard:

- **📊 Table Editor (`Data Explorer`)**:
  - Visually view, filter, sort, edit, or delete any row in tables (`User`, `Invoice`, `Wallet`, `Transaction`, `Investment`, `KYCDocument`, `RiskScore`).
  - Works like a live spreadsheet.
- **🔐 Auth Panel**:
  - View all registered user accounts, email confirmation status, last sign-in timestamps.
  - Reset user passwords or send magic login links.
- **⚡ SQL Editor**:
  - Run custom SQL queries, export data as CSV/JSON, create custom views, or adjust constraints.
- **📁 Storage Buckets**:
  - Access uploaded invoice PDF documents, tax reports, and KYC verification files.

---

### 2. FlowCapital Admin Command Center (In-App Management)

Within your live deployed FlowCapital application on Vercel, logging in with an **ADMIN** account gives you access to full in-app management:

- **`https://your-app.vercel.app/admin`**: Live platform analytics, volume stats, total liquidity deployed.
- **`https://your-app.vercel.app/admin/team`**: Manage all users (`SME`, `Enterprise`, `Investor`, `Admin`), filter by role, search users, invite new admins, and click **Delete User** to remove accounts.
- **`https://your-app.vercel.app/admin/invoices`**: Review, approve, or reject submitted invoices for financing.
- **`https://your-app.vercel.app/admin/payments`**: Monitor real-time transaction payouts and wallet balances.

---

## 🚀 How to Host FlowCapital on Vercel

Follow these steps to host your application on Vercel:

### Step 1 — Push Code to GitHub / GitLab / Bitbucket
Ensure your codebase is pushed to your Git repository:
```bash
git add .
git commit -m "Deploy to Vercel with 100% Supabase"
git push origin main
```

### Step 2 — Import Project into Vercel
1. Log in to [Vercel](https://vercel.com).
2. Click **"Add New" → "Project"**.
3. Import your `flow_capital` repository.
4. Set the **Root Directory** to `flowcapital` (or select the frontend directory).
5. Framework Preset will automatically select **Next.js**.

### Step 3 — Configure Environment Variables in Vercel
In the Vercel project deployment screen, open **Environment Variables** and add:

| Key | Example / Value | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<your-project-id>.supabase.co` | Your Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGci...` | Your Supabase Anon Public Key |
| `SUPABASE_URL` | `https://<your-project-id>.supabase.co` | Supabase API URL for server routes |
| `SUPABASE_ANON_KEY` | `eyJhbGci...` | Supabase Anon Key for server routes |
| `JWT_SECRET` | `your-secure-jwt-secret` | Token signing secret |
| `NEXT_PUBLIC_API_URL` | `https://your-app.vercel.app/api` | API Base Endpoint |
| `RAZORPAY_KEY_ID` | `rzp_test_...` | Razorpay Key ID |
| `RAZORPAY_KEY_SECRET` | `MCIk...` | Razorpay Secret |
| `EMAIL_USER` | `your-email@gmail.com` | Sender email address for SMTP OTP dispatch |
| `EMAIL_PASS` | `abcd efgh ijkl mnop` | Gmail App Password or SMTP Auth Pass |

### Step 4 — Click Deploy
1. Click **Deploy**. Vercel will build the Next.js application using Turbopack.
2. Once complete, Vercel gives you a live domain URL (e.g. `https://flowcapital.vercel.app`).

---

## 📊 Summary of Data Flow

```
[ User Enters Data on Vercel Web App ]
                 │
                 ▼
[ Vercel Next.js / Serverless API Functions ]
                 │
                 ▼
 [ Supabase PostgreSQL Cloud Database ] ◄───── Manage via Supabase Dashboard (https://supabase.com/dashboard)
                 ▲
                 │
  [ FlowCapital Admin Dashboard ] ◄───── Manage via /admin/team & /admin/invoices
```
