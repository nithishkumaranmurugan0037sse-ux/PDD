# GeneRisk – Local Development & Setup Guide

This guide covers running the GeneRisk monorepo locally, including the Python FastAPI backend, the React Vite web frontend, and the Flutter mobile application.

---

## Prerequisites

1. **Python**: 3.11 or newer (tested on Python 3.13)
2. **Node.js**: v18 or newer (tested on Node v26)
3. **Flutter SDK**: 3.16+ (optional, for running mobile emulator/device)
4. **Git**: Installed for version control

---

## 1. Backend Setup (FastAPI)

1. Open your terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```

2. (Optional but recommended) Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # Windows PowerShell:
   .\venv\Scripts\Activate.ps1
   # macOS / Linux:
   source venv/bin/activate
   ```

3. Install required Python packages:
   ```bash
   pip install -r requirements.txt
   ```

4. Create your local configuration file from `.env.example`:
   ```bash
   cp .env.example .env
   ```

5. Run automated tests to verify the setup:
   ```bash
   python -m pytest tests -v
   ```
   *All 13 automated tests (VCF parser, risk models, API endpoints, privacy export) should pass.*

6. Start the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   - API Root: `http://localhost:8000/`
   - Health Check: `http://localhost:8000/api/health`
   - Interactive Swagger API Docs: `http://localhost:8000/docs`

---

## 2. Web Frontend Setup (React + Vite + Tailwind)

1. Navigate to the `web` directory in a new terminal window:
   ```bash
   cd web
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Ensure `.env` is configured (defaults to local backend proxy):
   ```env
   VITE_API_BASE_URL=/api
   ```

4. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The web platform will be available at:
   - Local: `http://localhost:5173/`
   - Network (same Wi-Fi / other devices): Displayed in Vite terminal output (e.g. `http://192.168.x.x:5173/`)

5. Test production compilation:
   ```bash
   npm run build
   ```

---

## 3. Mobile Application Setup (Flutter)

1. Navigate to the `mobile` directory:
   ```bash
   cd mobile
   ```

2. Fetch Flutter packages:
   ```bash
   flutter pub get
   ```

3. Run unit and widget tests:
   ```bash
   flutter test
   ```

4. Run the app on an Android Emulator or iOS Simulator:
   ```bash
   flutter run
   ```

> **Networking note for mobile development**:
> - **Android Emulator**: Uses `http://10.0.2.2:8000/api` to communicate with the host machine.
> - **iOS Simulator / macOS**: Uses `http://127.0.0.1:8000/api`.
> - **Physical Phone on Wi-Fi**: Update `baseUrl` in `mobile/lib/services/api_service.dart` to your computer's local LAN IP (e.g. `http://192.168.1.50:8000/api`).

---

## 4. Supabase Database Configuration (Optional for Cloud Mode)

The backend includes a zero-configuration persistent mock store so that registration, login, VCF parsing, risk calculations, and exports work immediately out-of-the-box offline.

To connect live Supabase PostgreSQL:
1. Create a project at [supabase.com](https://supabase.com).
2. Go to the **SQL Editor** in your Supabase dashboard.
3. Paste the contents of `supabase/migrations/20261029000001_initial_schema.sql` and click **Run**.
4. Paste the contents of `supabase/seed.sql` and click **Run**.
5. Create a private bucket called `genetic-files` under **Storage**.
6. Copy your **Project URL**, **Anon Key**, and **Service Role Key** from **Project Settings -> API** into `backend/.env`:
   ```env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```
