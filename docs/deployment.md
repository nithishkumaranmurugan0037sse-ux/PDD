# GeneRisk – Cloud Deployment Guide

This guide details deploying GeneRisk to public cloud infrastructure so the website is accessible via a public HTTPS URL on any desktop or mobile browser worldwide, and the mobile app communicates with the cloud backend.

---

## Architecture Overview

| Component | Target Host | URL Example |
| :--- | :--- | :--- |
| **Web Frontend** | Vercel | `https://generisk.vercel.app` |
| **Backend API** | Render / Railway | `https://generisk-api.onrender.com` |
| **Database & Auth** | Supabase Cloud | `https://[id].supabase.co` |
| **Mobile App** | Android / iOS Stores | Configured to backend HTTPS URL |

---

## 1. Cloud Database Setup (Supabase)

1. Sign in to [Supabase](https://supabase.com) and click **New Project**.
2. Set a secure database password and choose your deployment region.
3. Once provisioned, navigate to the **SQL Editor**:
   - Create a new query, paste the contents of `supabase/migrations/20261029000001_initial_schema.sql`, and execute it.
   - Create a second query, paste the contents of `supabase/seed.sql`, and execute it.
4. Navigate to **Storage**:
   - Create a new bucket named `genetic-files`.
   - Set the bucket to **Private** (public access disabled).
5. Navigate to **Project Settings -> API** and copy:
   - `Project URL`
   - `anon public` key
   - `service_role` key (keep this secret; use only in backend environment variables).

---

## 2. Backend Cloud Deployment (Render)

1. Create a [Render](https://render.com) account.
2. Click **New + -> Web Service** and connect your Git repository.
3. Configure the service:
   - **Name**: `generisk-api`
   - **Root Directory**: `backend`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Under **Environment Variables**, add:
   ```env
   APP_ENV=production
   DEBUG=False
   JWT_SECRET=[generate-a-random-32-character-secret-string]
   SUPABASE_URL=https://your-project-id.supabase.co
   SUPABASE_KEY=your-supabase-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
   CORS_ORIGINS=https://generisk.vercel.app,http://localhost:5173
   ```
5. Click **Deploy Web Service**.
6. Once deployed, verify your backend health endpoint:
   ```bash
   curl https://generisk-api.onrender.com/api/health
   # Expected response: {"status":"healthy","service":"GeneRisk",...}
   ```

---

## 3. Web Frontend Cloud Deployment (Vercel)

1. Sign in to [Vercel](https://vercel.com).
2. Click **Add New -> Project** and import your Git repository.
3. Configure the project:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `web`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Under **Environment Variables**, add:
   ```env
   VITE_API_BASE_URL=https://generisk-api.onrender.com/api
   ```
5. Click **Deploy**.
6. Once deployment finishes, Vercel provides a public production HTTPS URL (e.g. `https://generisk.vercel.app`).
7. **Important**: Go back to your Render backend settings and ensure `CORS_ORIGINS` includes your live Vercel domain!

---

## 4. Mobile App Production Configuration

In `mobile/lib/services/api_service.dart`, the production URL is automatically selected when compiled in release mode (`kReleaseMode`):
```dart
static String get baseUrl {
  if (kReleaseMode) {
    return 'https://generisk-api.onrender.com/api';
  }
  // Local development fallbacks...
}
```

To build a release APK for Android testing:
```bash
cd mobile
flutter build apk --release
```
The output file will be at `build/app/outputs/flutter-apk/app-release.apk`.

To build for iOS:
```bash
cd mobile
flutter build ipa --release
```

---

## 5. Post-Deployment Verification Checklist

- [ ] Visit the public Vercel HTTPS website from desktop and mobile browsers.
- [ ] Register a new test user account and verify that login succeeds.
- [ ] Test the VCF Upload module using the 1-click **Load Synthetic Sample VCF** button.
- [ ] Review the **Analysis & QC Report** page to confirm variant parsing metrics.
- [ ] Click **Evaluate Disease Predictions** and verify risk calculations appear for all 5 conditions.
- [ ] Test exporting a clean clinical PDF report from the results page.
- [ ] Check the **Disease Library** to confirm all evidence references and clinical screening recommendations render correctly.
- [ ] Test exporting a personal data archive (`.json`) from the Privacy Management page.
- [ ] Test user account deletion to verify cascading data erasure.
