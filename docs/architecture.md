# GeneRisk – Architecture & System Design

GeneRisk is an evidence-based, cross-platform genetic disease risk stratification platform. It combines human genomic variant call files (VCF), environmental/behavioral lifestyle factors, and multi-generational family pedigrees to evaluate educational disease predispositions.

---

## 1. High-Level Architecture Diagram

```mermaid
flowchart TD
    subgraph Clients["Cross-Platform Clients"]
        WEB["React Web App (Vite + Tailwind)<br/>Hosted on Vercel"]
        MOB["Flutter Mobile App (Android & iOS)<br/>Dart Client"]
    end

    subgraph CloudBackend["Cloud Backend (Render / FastAPI)"]
        API["FastAPI REST Engine"]
        SEC["Auth & JWT Middleware"]
        VCF["VCF Streaming Parser<br/>(GRCh37/GRCh38 Assembly QC)"]
        RISK["Multi-Factorial Risk Engine<br/>(Models: T2D, CAD, HBOC, FH, Lynch)"]
        PDF["Clinical Report Generator"]
    end

    subgraph DatabaseLayer["Cloud Persistence (Supabase)"]
        AUTH["Supabase Auth (Users & JWT)"]
        PG["PostgreSQL Database<br/>(Profiles, Lifestyle, Pedigree, Assessments)"]
        STORE["Supabase Storage<br/>(Private Encrypted VCF Bucket)"]
        RLS["Row-Level Security (RLS)"]
    end

    subgraph EvidenceBase["Curated Biomedical Repositories"]
        CLINVAR["NCBI ClinVar<br/>(Pathogenic/Likely Pathogenic)"]
        GWAS["GWAS Catalog<br/>(Validated Common Polygenic Loci)"]
        GUIDELINES["ADA / AHA / NCCN<br/>(Clinical Action Recommendations)"]
    end

    WEB -->|HTTPS / REST API| API
    MOB -->|HTTPS / REST API| API
    API --> SEC
    SEC --> AUTH
    API --> VCF
    API --> RISK
    API --> PDF
    RISK --> CLINVAR
    RISK --> GWAS
    RISK --> GUIDELINES
    API --> RLS
    RLS --> PG
    API --> STORE
```

---

## 2. Component Details

### A. Web Client (`web/`)
- **Technology**: React 19, Vite, Tailwind CSS v4, Lucide Icons, React Router v7.
- **Role**: Responsive biomedical web portal accessible via desktop, tablet, and mobile browsers.
- **Capabilities**:
  - Full authentication (Sign in, Registration, Password Reset).
  - VCF file drag-and-drop uploader with format validation and assembly selector.
  - Interactive multi-factor lifestyle questionnaire with integrated BMI calculator.
  - Family medical history pedigree management.
  - Interactive risk prediction dashboards with accessible color-coded badges and risk ratios.
  - Client-side PDF clinical report generation using `jspdf`.
  - Full personal data export (JSON) and one-click account deletion.

### B. Mobile Client (`mobile/`)
- **Technology**: Flutter 3.x, Dart.
- **Role**: Native mobile application targeting Android and iOS devices.
- **Capabilities**:
  - Centralized authentication state with persistent secure token storage.
  - Native device file picker for selecting local `.vcf` or `.vcf.gz` files.
  - 1-click synthetic test sample loader.
  - Synchronized with the identical backend API and database as the web application.

### C. Backend API (`backend/`)
- **Technology**: Python 3.11+, FastAPI, Pydantic v2, Uvicorn.
- **Architecture**:
  - **Core**: Configuration, environment settings, JWT security, password hashing.
  - **Genetics (`app/genetics/`)**: VCF parser supporting text streams and gzip decompression, reference coordinate assembly validation (GRCh37/GRCh38), quality control metrics (Ti/Tv transition-to-transversion ratio, missing genotype rates).
  - **Risk Engine (`app/risk_engine/`)**: Separate, strictly versioned disease prediction algorithms (`T2D_COMPOSITE_v1.0`, `CAD_COMPOSITE_v1.0`, `HBOC_BRCA_v1.0`, `FH_LDLR_v1.0`, `LYNCH_v1.0`).
  - **API Endpoints (`app/api/`)**: Documented REST routes for Auth, Profile, Lifestyle, Family History, Genetics, Diseases, Risk, and User Privacy.

### D. Cloud Database & Storage (`supabase/`)
- **Technology**: Supabase PostgreSQL, Row-Level Security (RLS), Supabase Auth.
- **Isolation**:
  - Every user-specific table (`profiles`, `lifestyle_assessments`, `family_history`, `genetic_file_metadata`, `risk_assessments`, `consent_records`) enforces strict RLS policies: `auth.uid() = user_id`.
  - Disease catalog and assessment model version tables are configured with public read access.

---

## 3. Data Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as Patient / User
    participant Client as Web / Mobile App
    participant API as FastAPI Backend
    participant Parser as VCF QC Engine
    participant Risk as Risk Prediction Engine
    participant DB as Supabase PostgreSQL

    User->>Client: Uploads VCF file (or loads Synthetic Demo)
    Client->>API: POST /api/genetics/upload (Multipart)
    API->>Parser: Parse headers & detect assembly (GRCh38/37)
    Parser-->>API: Valid variants, Ti/Tv ratio, ClinVar matches
    API->>DB: Save genetic_file_metadata & findings
    API-->>Client: Returns file summary & QC metrics
    
    User->>Client: Requests Risk Evaluation
    Client->>API: POST /api/risk/evaluate { file_id }
    API->>DB: Retrieve Lifestyle & Family History
    DB-->>API: Return user metrics
    API->>Risk: Compute multi-factorial composite models
    Risk-->>API: Return Relative Risk, Absolute Risk %, Recommendations
    API->>DB: Save risk_assessments & findings
    API-->>Client: Return complete risk profile
    Client-->>User: Displays accessible report & PDF export
```

---

## 4. Multi-Factorial Risk Stratification Methodology

1. **Genetic Polygenic Multiplier**:
   - Matches user alleles against validated GWAS Catalog effect sizes (odds ratios).
   - Counts risk allele dosage (0, 1, or 2 copies).
   - Bounded by biologically plausible maximums to avoid over-inflation.
2. **Monogenic Pathogenic Screening**:
   - Strictly scans high-penetrance cancer and cardiovascular genes (*BRCA1*, *BRCA2*, *LDLR*, *APOB*, *MLH1*).
   - Differentiates high-penetrance monogenic risk (lifetime absolute risk >50%) from polygenic common variants.
3. **Lifestyle Multiplier**:
   - Synthesizes modifiable environmental risk factors: BMI (anthropometrics), physical activity duration, dietary pattern (e.g. Mediterranean vs Western), smoking exposure, and sleep quality.
4. **Family Pedigree Multiplier**:
   - Weighs 1st-degree (parents, siblings, children) vs 2nd-degree relative diagnoses and premature ages of onset (<55 in males, <65 in females for CAD).
5. **Confidence Rating**:
   - Categorized as `HIGH` (genetics + lifestyle + pedigree present), `MODERATE` (2 of 3 present), or `LIMITED_EVIDENCE` (1 or fewer present).
