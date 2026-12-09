# GeneRisk – Genetic Disease Risk Prediction Platform

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI%200.115+-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/Web-React%2019%20%2B%20Vite-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Flutter](https://img.shields.io/badge/Mobile-Flutter%203.x-02569B?logo=flutter&logoColor=white)](https://flutter.dev)
[![Supabase](https://img.shields.io/badge/Database-Supabase%20PostgreSQL-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![Tests](https://img.shields.io/badge/Tests-13%2F13%20Passed-brightgreen)](backend/tests)

GeneRisk is a complete, cross-platform genetic disease risk stratification platform. It combines human genomic variant call files (VCF), environmental and behavioral lifestyle factors, and multi-generational family pedigrees to deliver transparent, evidence-based educational estimates of predisposition to major chronic diseases.

---

> ### ⚠️ Important Clinical Disclaimer
> **GeneRisk is an educational and informational risk assessment platform, NOT a medical diagnostic test.** 
> It does not diagnose disease or establish clinical certainty. Having genetic risk alleles does not guarantee disease onset, and the absence of tested variants does not eliminate risk. Never modify prescription medications or clinical surveillance regimens without consulting a licensed physician or certified genetic counselor.

---

## Supported Conditions & Scientific Models

1. **Type 2 Diabetes Mellitus (`T2D_COMPOSITE_v1.0`)**:
   - Polygenic risk score from validated common GWAS loci (*TCF7L2*, *PPARG*, *KCNQ1*, *SLC30A8*).
   - Multi-factor lifestyle synthesis (BMI anthropometrics, physical activity, diet, sleep duration).
   - First-degree family history multiplier.
2. **Coronary Artery Disease (`CAD_COMPOSITE_v1.0`)**:
   - 9p21.3 risk locus (*CDKN2B-AS1* rs10757278), *LPA* (elevated Lp(a)), and *APOE* epsilon genotypes.
   - Cardiovascular lifestyle risk factors (tobacco smoking, physical activity, dietary patterns).
   - Premature CAD family pedigree (<55 in males, <65 in females).
3. **Hereditary Breast & Ovarian Cancer Syndrome (`HBOC_BRCA_v1.0`)**:
   - High-penetrance ClinVar pathogenic and likely-pathogenic variant screening in *BRCA1* and *BRCA2*.
   - Clearly separates monogenic high-penetrance mutations (>50% lifetime risk) from general population baselines.
4. **Familial Hypercholesterolemia (`FH_LDLR_v1.0`)**:
   - Pathogenic variant screening in *LDLR*, *APOB*, and *PCSK9*.
   - Incorporates early family hypercholesterolemia and cardiovascular history.
5. **Lynch Syndrome (`LYNCH_v1.0`)**:
   - DNA mismatch repair germline screening in *MLH1*, *MSH2*, *MSH6*, and *PMS2*.
   - High-resolution colonoscopy surveillance guidance and family cascade testing alerts.

---

## Monorepo Project Structure

```
PDD_oct/
├── backend/                  # Python FastAPI Backend
│   ├── app/
│   │   ├── api/              # REST Endpoints (Auth, Profile, Lifestyle, VCF, Risk, etc.)
│   │   ├── core/             # Configuration, Database engine, JWT Security
│   │   ├── genetics/         # VCF Stream Parser, QC metrics, ClinVar/GWAS Reference DB
│   │   │   └── data/         # Bundled synthetic GRCh38 sample VCF for instant testing
│   │   ├── risk_engine/      # Evidence-based, versioned calculation models
│   │   └── schemas/          # Pydantic v2 request/response validation
│   ├── tests/                # Automated pytest suite (13 comprehensive tests)
│   ├── requirements.txt      # Python dependencies
│   └── .env.example          # Environment variables template
├── web/                      # React Web Frontend
│   ├── src/
│   │   ├── components/       # Navbar, Footer, Disclaimer, RiskBadge, ProtectedRoute
│   │   ├── context/          # AuthContext (JWT persistence, user state)
│   │   ├── pages/            # All 16 required application pages
│   │   └── services/         # Centralized API service client
│   ├── package.json          # Dependencies (React 19, Tailwind v4, Lucide, jsPDF)
│   ├── vite.config.js        # Vite + Tailwind plugin configuration & proxy
│   └── .env.example          # Web environment variables
├── mobile/                   # Flutter Mobile Application
│   ├── lib/
│   │   ├── models/           # Dart data models
│   │   ├── screens/          # All 12 mobile screens (Android & iOS)
│   │   ├── services/         # API client & auth storage service
│   │   ├── widgets/          # Shared mobile UI components
│   │   └── main.dart         # Entry point & medical color theme
│   ├── test/                 # Flutter unit & widget tests
│   └── pubspec.yaml          # Flutter dependencies
├── supabase/
│   ├── migrations/           # Version-controlled PostgreSQL migrations with RLS
│   └── seed.sql              # Seed catalog for 5 disease models & evidence sources
├── docs/                     # Technical Documentation
│   ├── architecture.md       # Architecture diagrams, data flow, methodology
│   ├── setup.md              # Local execution guide
│   ├── deployment.md         # Production deployment (Render, Vercel, Supabase)
│   ├── privacy.md            # Privacy, GDPR portability, and account erasure
│   └── api.md                # Comprehensive REST API reference
├── .gitignore                # Production gitignore
└── README.md                 # Project overview
```

---

## Quick Start (Local Development)

### 1. Run the Backend API
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```
- API Root: `http://localhost:8000/`
- Interactive Swagger UI: `http://localhost:8000/docs`

### 2. Run the Web Application
```bash
cd web
npm install
npm run dev
```
- Opens at: `http://localhost:5173/` (accessible from any browser on your network)

### 3. Run Automated Tests
```bash
cd backend
python -m pytest tests -v
```
Output:
```
======================= 13 passed in 1.63s =======================
```

---

## 16 Web Application Pages Implemented

1. **Landing Page (`/`)**: Biomedical hero, 4-step workflow, supported disease cards, clinical disclaimers.
2. **Registration Page (`/register`)**: Account creation with explicit educational consent checkbox.
3. **Login Page (`/login`)**: Secure JWT authentication with persistent user sessions.
4. **Password Reset Page (`/password-reset`)**: Token-based recovery workflow.
5. **Dashboard (`/dashboard`)**: Welcome header, upload status, variant counters, disease risk summary cards, lifestyle & family history widgets.
6. **User Profile (`/profile`)**: Demographics (sex, date of birth, self-identified ancestry/ethnicity for GWAS calibration).
7. **Lifestyle Questionnaire (`/lifestyle`)**: Smoking, alcohol, physical activity, dietary pattern, sleep hours, and integrated BMI calculator.
8. **Family History Form (`/family-history`)**: Biological relatives pedigree tracking with age of onset and lineage.
9. **VCF Upload Page (`/upload-vcf`)**: File uploader, assembly selector (GRCh38 / GRCh37), and 1-click **Load Synthetic Sample VCF** button.
10. **Analysis Status Page (`/analysis-status/:id`)**: Real-time QC metrics (valid variants, Ti/Tv ratio, ClinVar matches).
11. **Risk Results Page (`/results`)**: Comprehensive disease risk cards, risk ratios, genetic findings breakdown, physician discussion guidance, and PDF report export.
12. **Disease Library (`/diseases`)**: Searchable and filterable clinical catalog across Cardiometabolic, Cardiovascular, and Oncology conditions.
13. **Individual Disease Detail (`/diseases/:id`)**: Biological basis, key genes, symptoms, prevention, screening guidelines, and scientific citations.
14. **Assessment History (`/history`)**: Chronological timeline of past risk evaluations.
15. **Privacy & Data Management (`/privacy`)**: One-click JSON data archive export (GDPR Portability) and permanent account erasure (GDPR Erasure).
16. **Contact & Clinical Guidance (`/help`)**: Genetic counselor directories (NSGC, ACMG), physician discussion checklists, FAQ, and support desk.

---

## GitHub Repository Setup Instructions

As requested, a remote repository has **not** been pushed to automatically. Follow these simple steps to create and connect your remote GitHub repository:

1. **Install Git** (if not already installed on your system) from [git-scm.com](https://git-scm.com).
2. Open PowerShell in the workspace root (`c:\Users\onefo\OneDrive\Desktop\PDD_oct`):
   ```bash
   git init
   git add .
   git commit -m "Initial commit: GeneRisk full-stack cross-platform platform"
   ```
3. Go to [github.com/new](https://github.com/new) and create a new repository called `generisk`.
4. Link and push your workspace:
   ```bash
   git remote add origin https://github.com/<your-username>/generisk.git
   git branch -M main
   git push -u origin main
   ```

---

## Production Cloud Deployment (Public URL)

1. **Database & Storage (Supabase)**:
   - Create a project on [supabase.com](https://supabase.com).
   - In the SQL Editor, run `supabase/migrations/20261029000001_initial_schema.sql` and `supabase/seed.sql`.
   - Create a private bucket called `genetic-files`.
2. **Backend (Render)**:
   - Create a Web Service on [render.com](https://render.com) pointing to the `backend/` directory.
   - Set Build Command: `pip install -r requirements.txt`
   - Set Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Add environment variables: `SUPABASE_URL`, `SUPABASE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `JWT_SECRET`, `CORS_ORIGINS`.
3. **Web Frontend (Vercel)**:
   - Import the repository on [vercel.com](https://vercel.com) selecting `web/` as root directory.
   - Set Environment Variable: `VITE_API_BASE_URL=https://your-backend.onrender.com/api`
   - Deploy. Your site is immediately live at `https://generisk.vercel.app` (or custom domain).

---

## License & Attribution

- Built with modern biomedical open-source standards.
- Genetic associations sourced from **NCBI ClinVar** and **NHGRI-EBI GWAS Catalog**.
- Clinical recommendations adapted from **ADA**, **AHA**, and **NCCN** clinical practice guidelines.
