# Hostinger Production Deployment Guide (GitHub + Node.js + MySQL)

This repository is structured for **zero-config single-app deployment on Hostinger** (serving both the React frontend build and Express + Prisma MySQL API from one Node.js application).

---

## 1. Create MySQL Database in Hostinger hPanel
1. Go to **hPanel -> Databases -> Management**.
2. Create a new MySQL database, username, and strong password.
3. Note your connection string:
   ```env
   DATABASE_URL="mysql://DB_USER:DB_PASSWORD@127.0.0.1:3306/DB_NAME"
   ```

## 2. Connect GitHub Repo in Hostinger Node.js Web App
1. Go to **hPanel -> Websites -> Add Website -> Node.js Web App**.
2. Connect your GitHub repository (`Saas-Hrms`) and select branch **`mysql-migration`** (or `main` after merging).
3. Configure build & start settings:
   - **Node.js Version:** `18.x` or `20.x` (recommended)
   - **Root Directory:** `/` (repo root)
   - **Build Command:** `npm run build`
   - **Start Command:** `npm start`

## 3. Set Environment Variables in Hostinger
Add these in Hostinger **Environment Variables** (or `backend/.env`):
```env
NODE_ENV=production
PORT=5000
DATABASE_URL=mysql://DB_USER:DB_PASSWORD@127.0.0.1:3306/DB_NAME
JWT_SECRET=replace_with_strong_64_char_random_secret
JWT_EXPIRES_IN=7d
ENABLE_FACE_RECOGNITION=false
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.0-flash
```
*(Optional: set `ALLOWED_ORIGINS=https://yourdomain.com` if you want strict CORS.)*

## 4. Push Schema & Seed Initial Accounts (One-Time)
From Hostinger SSH / Terminal in the repo root:
```bash
npm run db:push
npm run db:seed
```
This creates all 32 MySQL tables and seeds the initial dashboard accounts (`super_admin@hrms.com`, `company_admin@hrms.com`, `hr_manager@hrms.com`, `employee@hrms.com`, etc. with password `Admin@123`). **Change the default passwords immediately after first login.**

## 5. Verify Live Health
Open `https://yourdomain.com/api/health` — it should return:
```json
{ "status": "healthy", "database": "connected", "engine": "mysql" }
```
