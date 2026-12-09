-- ============================================================================
-- GENIRISK: PRIVATE STORAGE BUCKET & HARDENED RLS POLICIES
-- Ensures genetic VCF files are strictly isolated per authenticated user.
-- ============================================================================

-- 1. Create private bucket for genetic files (if not already created)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'genetic-files',
    'genetic-files',
    false,
    52428800, -- 50 MB
    ARRAY['text/plain', 'application/octet-stream', 'application/gzip', 'application/x-gzip']
)
ON CONFLICT (id) DO UPDATE SET
    public = false,
    file_size_limit = 52428800;

-- 2. Storage Object RLS Policies:
-- Files MUST be stored under `<auth.uid()>/<filename>`
DROP POLICY IF EXISTS "Users can upload their own genetic files" ON storage.objects;
CREATE POLICY "Users can upload their own genetic files"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'genetic-files'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Users can read their own genetic files" ON storage.objects;
CREATE POLICY "Users can read their own genetic files"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (
        bucket_id = 'genetic-files'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Users can delete their own genetic files" ON storage.objects;
CREATE POLICY "Users can delete their own genetic files"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'genetic-files'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

-- 3. Allow authenticated users to insert/delete findings ONLY for their own assessments
DROP POLICY IF EXISTS "Users can insert findings for their own assessments" ON public.risk_assessment_findings;
CREATE POLICY "Users can insert findings for their own assessments"
    ON public.risk_assessment_findings FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.risk_assessments
            WHERE public.risk_assessments.id = public.risk_assessment_findings.assessment_id
            AND public.risk_assessments.user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Users can delete findings for their own assessments" ON public.risk_assessment_findings;
CREATE POLICY "Users can delete findings for their own assessments"
    ON public.risk_assessment_findings FOR DELETE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.risk_assessments
            WHERE public.risk_assessments.id = public.risk_assessment_findings.assessment_id
            AND public.risk_assessments.user_id = auth.uid()
        )
    );
