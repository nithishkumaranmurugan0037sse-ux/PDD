-- ============================================================================
-- GENIRISK: GENETIC DISEASE RISK PREDICTION PLATFORM
-- Initial Database Schema Migration
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES TABLE
-- Extends Supabase auth.users with demographic & clinical profile info
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    display_name TEXT,
    date_of_birth DATE,
    biological_sex TEXT CHECK (biological_sex IN ('male', 'female', 'other', 'prefer_not_to_say')),
    ethnicity TEXT,
    phone TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Index for profile queries
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- ----------------------------------------------------------------------------
-- 2. LIFESTYLE ASSESSMENTS
-- Tracks user-reported environmental & behavioral risk factors
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.lifestyle_assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    smoking_status TEXT NOT NULL CHECK (smoking_status IN ('never', 'former', 'current_light', 'current_heavy')),
    alcohol_intake TEXT NOT NULL CHECK (alcohol_intake IN ('none', 'moderate', 'heavy')),
    physical_activity_level TEXT NOT NULL CHECK (physical_activity_level IN ('sedentary', 'moderate', 'active', 'high')),
    sleep_hours_avg NUMERIC(3, 1) NOT NULL CHECK (sleep_hours_avg >= 2.0 AND sleep_hours_avg <= 18.0),
    dietary_pattern TEXT NOT NULL CHECK (dietary_pattern IN ('standard_western', 'mediterranean', 'plant_based', 'balanced', 'high_fat_low_carb')),
    bmi NUMERIC(4, 1) NOT NULL CHECK (bmi >= 10.0 AND bmi <= 80.0),
    blood_pressure_systolic INT CHECK (blood_pressure_systolic BETWEEN 60 AND 250),
    blood_pressure_diastolic INT CHECK (blood_pressure_diastolic BETWEEN 40 AND 150),
    fasting_glucose_mg_dl NUMERIC(5, 1) CHECK (fasting_glucose_mg_dl BETWEEN 40.0 AND 400.0),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_lifestyle_user ON public.lifestyle_assessments(user_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 3. FAMILY MEDICAL HISTORY
-- Tracks 1st and 2nd degree relatives with relevant conditions
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.family_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    condition_name TEXT NOT NULL,
    relationship TEXT NOT NULL CHECK (relationship IN ('parent', 'sibling', 'child', 'maternal_grandparent', 'paternal_grandparent', 'aunt_uncle', 'other')),
    age_of_onset INT CHECK (age_of_onset BETWEEN 0 AND 120),
    is_maternal BOOLEAN,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_family_history_user ON public.family_history(user_id);

-- ----------------------------------------------------------------------------
-- 4. GENETIC FILE METADATA
-- Stores private VCF file references, validation status, and parsing metrics
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.genetic_file_metadata (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    filename TEXT NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    genome_assembly TEXT NOT NULL CHECK (genome_assembly IN ('GRCh37', 'GRCh38')),
    storage_path TEXT NOT NULL,
    file_checksum TEXT,
    status TEXT NOT NULL DEFAULT 'uploaded' CHECK (status IN ('uploaded', 'validating', 'processing', 'completed', 'failed')),
    error_message TEXT,
    total_variants_detected INT DEFAULT 0,
    annotated_variants_count INT DEFAULT 0,
    processing_started_at TIMESTAMPTZ,
    processing_completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_genetic_files_user ON public.genetic_file_metadata(user_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 5. DISEASE CATALOG
-- Curated biomedical library of supported conditions
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.disease_catalog (
    id TEXT PRIMARY KEY, -- e.g. 'type_2_diabetes', 'coronary_artery_disease'
    name TEXT NOT NULL,
    category TEXT NOT NULL, -- e.g. 'Cardiometabolic', 'Oncology', 'Rare Monogenic'
    overview TEXT NOT NULL,
    biological_basis TEXT NOT NULL,
    key_genes TEXT[] NOT NULL DEFAULT '{}',
    symptoms TEXT[] NOT NULL DEFAULT '{}',
    risk_factors TEXT[] NOT NULL DEFAULT '{}',
    prevention_guidelines TEXT[] NOT NULL DEFAULT '{}',
    screening_recommendations TEXT[] NOT NULL DEFAULT '{}',
    consultation_advice TEXT NOT NULL,
    evidence_sources JSONB NOT NULL DEFAULT '[]'::jsonb,
    last_reviewed_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ----------------------------------------------------------------------------
-- 6. ASSESSMENT MODEL VERSIONS
-- Versioned provenance & scientific references for every risk calculation
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.assessment_model_versions (
    id TEXT PRIMARY KEY, -- e.g. 'T2D_COMPOSITE_v1.0'
    disease_id TEXT NOT NULL REFERENCES public.disease_catalog(id) ON DELETE RESTRICT,
    version_label TEXT NOT NULL,
    model_type TEXT NOT NULL CHECK (model_type IN ('pathogenic_variant_screening', 'polygenic_lifestyle_composite', 'multifactorial_empirical')),
    provenance TEXT NOT NULL,
    target_population TEXT NOT NULL,
    assumptions_and_limitations TEXT NOT NULL,
    scientific_references JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ----------------------------------------------------------------------------
-- 7. RISK ASSESSMENTS
-- Comprehensive calculation output for a user and disease
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.risk_assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    file_id UUID REFERENCES public.genetic_file_metadata(id) ON DELETE SET NULL,
    disease_id TEXT NOT NULL REFERENCES public.disease_catalog(id) ON DELETE RESTRICT,
    model_version_id TEXT NOT NULL REFERENCES public.assessment_model_versions(id) ON DELETE RESTRICT,
    risk_category TEXT NOT NULL CHECK (risk_category IN (
        'average_population_risk',
        'moderately_elevated',
        'significantly_elevated',
        'pathogenic_variant_detected',
        'carrier_only',
        'inconclusive_data'
    )),
    relative_risk_ratio NUMERIC(5, 2), -- e.g. 1.45
    absolute_risk_percent NUMERIC(5, 1), -- e.g. 18.2%
    population_baseline_percent NUMERIC(5, 1), -- e.g. 10.5%
    confidence_level TEXT NOT NULL CHECK (confidence_level IN ('high', 'moderate', 'limited_evidence')),
    genetic_contribution_summary TEXT NOT NULL,
    lifestyle_contribution_summary TEXT NOT NULL,
    family_history_contribution_summary TEXT NOT NULL,
    contributing_factors JSONB NOT NULL DEFAULT '{}'::jsonb,
    clinical_limitations TEXT NOT NULL,
    actionable_recommendations TEXT[] NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_risk_assessments_user ON public.risk_assessments(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_risk_assessments_disease ON public.risk_assessments(disease_id);

-- ----------------------------------------------------------------------------
-- 8. RISK ASSESSMENT FINDINGS
-- Individual genetic variants identified and mapped to clinical databases
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.risk_assessment_findings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assessment_id UUID NOT NULL REFERENCES public.risk_assessments(id) ON DELETE CASCADE,
    variant_id TEXT NOT NULL, -- e.g. rs7903146 or chr17:43071077:G:A
    gene_symbol TEXT NOT NULL,
    chromosome TEXT NOT NULL,
    position BIGINT NOT NULL,
    reference_allele TEXT NOT NULL,
    alternate_allele TEXT NOT NULL,
    user_genotype TEXT NOT NULL, -- e.g. 'C/T'
    clinical_significance TEXT NOT NULL, -- 'Pathogenic', 'Likely Pathogenic', 'Risk Allele', 'Benign', 'VUS'
    source_database TEXT NOT NULL, -- 'ClinVar', 'GWAS Catalog'
    odds_ratio NUMERIC(5, 2),
    effect_description TEXT NOT NULL,
    pubmed_citation TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_findings_assessment ON public.risk_assessment_findings(assessment_id);

-- ----------------------------------------------------------------------------
-- 9. USER CONSENT RECORDS
-- Audit trail for genetic data processing and terms consent
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.consent_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    consent_type TEXT NOT NULL CHECK (consent_type IN ('genetic_data_processing', 'terms_and_privacy', 'data_retention_agreement')),
    granted BOOLEAN NOT NULL DEFAULT true,
    policy_version TEXT NOT NULL DEFAULT 'v1.0',
    ip_address TEXT,
    user_agent TEXT,
    granted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_consents_user ON public.consent_records(user_id);

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Strict user-data isolation: each user can only read/write their own records
-- ----------------------------------------------------------------------------

-- Enable RLS on all user-specific tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lifestyle_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.genetic_file_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.risk_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.risk_assessment_findings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;

-- Catalog tables have public read access
ALTER TABLE public.disease_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_model_versions ENABLE ROW LEVEL SECURITY;

-- Policies for public.profiles
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
    ON public.profiles FOR INSERT
    WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can delete their own profile" ON public.profiles;
CREATE POLICY "Users can delete their own profile"
    ON public.profiles FOR DELETE
    USING (auth.uid() = id);

-- Policies for public.lifestyle_assessments
DROP POLICY IF EXISTS "Users can manage their own lifestyle data" ON public.lifestyle_assessments;
CREATE POLICY "Users can manage their own lifestyle data"
    ON public.lifestyle_assessments FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Policies for public.family_history
DROP POLICY IF EXISTS "Users can manage their own family history" ON public.family_history;
CREATE POLICY "Users can manage their own family history"
    ON public.family_history FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Policies for public.genetic_file_metadata
DROP POLICY IF EXISTS "Users can manage their own genetic files" ON public.genetic_file_metadata;
CREATE POLICY "Users can manage their own genetic files"
    ON public.genetic_file_metadata FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Policies for public.risk_assessments
DROP POLICY IF EXISTS "Users can view their own risk assessments" ON public.risk_assessments;
CREATE POLICY "Users can view their own risk assessments"
    ON public.risk_assessments FOR SELECT
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create their own risk assessments" ON public.risk_assessments;
CREATE POLICY "Users can create their own risk assessments"
    ON public.risk_assessments FOR INSERT
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own risk assessments" ON public.risk_assessments;
CREATE POLICY "Users can delete their own risk assessments"
    ON public.risk_assessments FOR DELETE
    USING (auth.uid() = user_id);

-- Policies for public.risk_assessment_findings
DROP POLICY IF EXISTS "Users can view findings for their own assessments" ON public.risk_assessment_findings;
CREATE POLICY "Users can view findings for their own assessments"
    ON public.risk_assessment_findings FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.risk_assessments
            WHERE public.risk_assessments.id = public.risk_assessment_findings.assessment_id
            AND public.risk_assessments.user_id = auth.uid()
        )
    );

-- Policies for public.consent_records
DROP POLICY IF EXISTS "Users can view their own consent records" ON public.consent_records;
CREATE POLICY "Users can view their own consent records"
    ON public.consent_records FOR SELECT
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create their own consent records" ON public.consent_records;
CREATE POLICY "Users can create their own consent records"
    ON public.consent_records FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Public read policies for catalog and model tables
DROP POLICY IF EXISTS "Public read for disease catalog" ON public.disease_catalog;
CREATE POLICY "Public read for disease catalog"
    ON public.disease_catalog FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Public read for model versions" ON public.assessment_model_versions;
CREATE POLICY "Public read for model versions"
    ON public.assessment_model_versions FOR SELECT
    USING (true);

-- ----------------------------------------------------------------------------
-- AUTOMATIC PROFILE TRIGGER ON AUTH.USERS SIGNUP
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, display_name)
    VALUES (
        new.id,
        new.email,
        COALESCE(new.raw_user_meta_data->>'full_name', ''),
        COALESCE(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to invoke profile creation on auth signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
