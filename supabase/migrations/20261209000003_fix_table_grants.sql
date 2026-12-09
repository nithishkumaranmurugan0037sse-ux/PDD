-- ============================================================================
-- GENIRISK: TABLE-LEVEL GRANTS FOR SUPABASE AUTHENTICATED / ANON ROLES
-- Required so PostgreSQL allows authenticated users to hit tables protected by RLS.
-- Row Level Security policies (auth.uid() = user_id) remain strictly enforced.
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON
    public.disease_catalog,
    public.assessment_model_versions
TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON
    public.profiles,
    public.lifestyle_assessments,
    public.family_history,
    public.genetic_file_metadata,
    public.risk_assessments,
    public.risk_assessment_findings,
    public.consent_records
TO authenticated;
