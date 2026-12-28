-- ============================================================================
-- GENIRISK MIGRATION: EXPAND DISEASE CATALOG & ASSESSMENT MODELS (5 -> 10)
-- Adds 5 evidence-based conditions and model versions idempotently.
-- ============================================================================

INSERT INTO public.disease_catalog (
    id, name, category, overview, biological_basis, key_genes, symptoms,
    risk_factors, prevention_guidelines, screening_recommendations,
    consultation_advice, evidence_sources, last_reviewed_date
) VALUES
(
    'venous_thromboembolism',
    'Venous Thromboembolism & Thrombophilia (VTE)',
    'Cardiovascular',
    'Deep vein thrombosis (DVT) and pulmonary embolism (PE) influenced by inherited hypercoagulable variants alongside immobility, surgery, or hormone exposure.',
    'Factor V Leiden (F5 rs6025) causes activated protein C resistance, while Prothrombin G20210A (F2 rs1799963) raises plasma prothrombin levels.',
    ARRAY['F5', 'F2', 'ABO', 'PROC', 'PROS1', 'SERPINC1'],
    ARRAY['Unilateral leg swelling or calf pain', 'Sudden shortness of breath', 'Pleuritic chest pain', 'Rapid heart rate'],
    ARRAY['Factor V Leiden or Prothrombin G20210A variant', 'Prolonged immobility or travel', 'Major surgery', 'Estrogen therapy', 'Family history of DVT/PE'],
    ARRAY['Maintain leg mobility during long travel', 'Discuss perioperative thromboprophylaxis with surgeons', 'Review estrogen-therapy risks if carrying F5/F2 variants'],
    ARRAY['Targeted thrombophilia evaluation for unprovoked VTE before age 50 or strong family history.'],
    'Consult a hematologist or physician before surgery or starting hormonal therapy. Seek urgent care for acute leg swelling or breathlessness.',
    '[{"source": "ASH VTE Guidelines", "pmid": "23900608"}, {"source": "ClinVar Thrombophilia Panel", "pmid": "28174134"}]'::jsonb,
    '2026-09-01'
),
(
    'atrial_fibrillation',
    'Atrial Fibrillation (AFib)',
    'Cardiovascular',
    'Common sustained cardiac arrhythmia marked by disorganized atrial electrical activity that raises stroke and heart failure risk.',
    'GWAS loci near PITX2 (4q25), ZFHX3 (16q22), and KCNN3 (1q21) alter atrial action potential duration and electrical stability.',
    ARRAY['PITX2 (4q25)', 'ZFHX3', 'KCNN3', 'TTN', 'SCN5A'],
    ARRAY['Irregular or racing palpitations', 'Exertional fatigue', 'Lightheadedness', 'Shortness of breath'],
    ARRAY['4q25 / PITX2 risk alleles', 'Hypertension', 'Sleep apnea', 'Excess alcohol intake', 'Structural heart disease'],
    ARRAY['Keep blood pressure < 120/80 mmHg', 'Screen and treat obstructive sleep apnea', 'Moderate or avoid alcohol', 'Regular moderate aerobic exercise'],
    ARRAY['AHA/ACC recommends pulse assessment or ECG rhythm checks during adult clinical visits, especially age >= 65.'],
    'Discuss palpitations or irregular-rhythm alerts with a cardiologist for 12-lead ECG confirmation.',
    '[{"source": "AFGen Consortium Meta-Analysis", "pmid": "22690879"}]'::jsonb,
    '2026-09-05'
),
(
    'hereditary_hemochromatosis',
    'Hereditary Hemochromatosis (HFE)',
    'Cardiometabolic',
    'Autosomal recessive iron-overload condition causing excess intestinal iron absorption and progressive organ deposition.',
    'Variants in HFE (C282Y and H63D) reduce hepcidin signaling, allowing excess dietary iron accumulation in liver, heart, and pancreas.',
    ARRAY['HFE', 'HJV', 'HAMP', 'TFR2', 'SLC40A1'],
    ARRAY['Chronic fatigue', 'Joint pain (knuckles)', 'Elevated liver transaminases', 'Bronze skin pigmentation'],
    ARRAY['Homozygous HFE C282Y or compound C282Y/H63D', 'Family history of iron overload', 'Excess alcohol or iron supplements'],
    ARRAY['Avoid unnecessary iron supplements', 'Limit alcohol to protect liver health', 'Therapeutic phlebotomy when clinically indicated'],
    ARRAY['AASLD recommends fasting transferrin saturation and serum ferritin testing for HFE risk genotypes.'],
    'Ask your physician for a fasting iron panel (serum ferritin and transferrin saturation).',
    '[{"source": "AASLD Hemochromatosis Guidance", "pmid": "11812557"}, {"source": "ClinVar HFE Review", "pmid": "37176017"}]'::jsonb,
    '2026-09-10'
),
(
    'age_related_macular_degeneration',
    'Age-Related Macular Degeneration (AMD)',
    'Ophthalmology',
    'Progressive degeneration of the central retina (macula) affecting central reading and facial recognition vision in older adults.',
    'Alternative complement dysregulation (CFH Y402H, C3 R102G) and the 10q26 ARMS2 locus, amplified strongly by tobacco smoke.',
    ARRAY['CFH', 'ARMS2', 'C3', 'CFB', 'HTRA1'],
    ARRAY['Wavy or distorted straight lines', 'Blurred central reading vision', 'Dark central spot', 'Difficulty in dim light'],
    ARRAY['CFH and ARMS2 risk alleles', 'Tobacco smoking', 'Age > 55', 'Low dietary carotenoid intake'],
    ARRAY['Complete smoking cessation', 'Leafy green diet rich in lutein and zeaxanthin', 'UV-protective sunglasses', 'Ophthalmologist-guided AREDS2 vitamins when appropriate'],
    ARRAY['AAO recommends comprehensive dilated eye exams every 1-2 years starting at age 55.'],
    'Schedule a dilated retinal exam with an ophthalmologist, especially if you smoke or notice visual distortion.',
    '[{"source": "Klein et al. CFH Discovery", "pmid": "16360656"}, {"source": "Yates et al. ARMS2 & C3 GWAS", "pmid": "17569110"}]'::jsonb,
    '2026-09-12'
),
(
    'alpha_1_antitrypsin_deficiency',
    'Alpha-1 Antitrypsin Deficiency (AATD)',
    'Pulmonary',
    'Inherited serpinopathy caused by SERPINA1 misfolding mutations, increasing risk of early-onset COPD/emphysema and hepatic injury.',
    'Pi*Z (rs28929474) and Pi*S (rs17580) alleles trap misfolded AAT in liver cells and leave alveoli vulnerable to neutrophil elastase.',
    ARRAY['SERPINA1'],
    ARRAY['Early-onset shortness of breath', 'Chronic cough or wheezing', 'Elevated liver enzymes'],
    ARRAY['Pi*ZZ or Pi*SZ SERPINA1 genotypes', 'Tobacco smoke or dust exposure', 'Family history of early COPD'],
    ARRAY['Strictly avoid active and passive tobacco smoke', 'Avoid airborne occupational irritants', 'Stay current on respiratory vaccinations'],
    ARRAY['ATS/ERS recommends serum AAT quantification and phenotyping for early-onset COPD or unexplained liver disease.'],
    'Consult a pulmonologist or hepatologist for serum alpha-1 antitrypsin level testing and spirometry.',
    '[{"source": "ATS/ERS AATD Statement", "pmid": "23696881"}, {"source": "SERPINA1 Population Cohort", "pmid": "37651347"}]'::jsonb,
    '2026-09-15'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.assessment_model_versions (
    id, disease_id, version_label, model_type, provenance, target_population,
    assumptions_and_limitations, scientific_references, is_active
) VALUES
(
    'VTE_SCREEN_v1.0',
    'venous_thromboembolism',
    'Version 1.0 (ClinVar Thrombophilia Screen)',
    'pathogenic_variant_screening',
    'Screens Factor V Leiden (F5 rs6025), Prothrombin G20210A (F2 rs1799963), and ABO blood group determinant (rs8176719).',
    'Adults evaluating inherited DVT and pulmonary embolism susceptibility.',
    'Does not assay Protein C, Protein S, or Antithrombin III activity levels.',
    '[{"pmid": "23900608", "title": "Factor V Leiden and VTE risk"}, {"pmid": "28174134", "title": "Prothrombin G20210A thrombophilia"}]'::jsonb,
    true
),
(
    'AFIB_COMPOSITE_v1.0',
    'atrial_fibrillation',
    'Version 1.0 (AFGen Polygenic Composite)',
    'polygenic_lifestyle_composite',
    'Integrates PITX2 (rs2200733), ZFHX3 (rs2106261), and KCNN3 (rs13376333) GWAS loci with cardiovascular lifestyle and family history.',
    'Adults aged 25-80 assessing multifactorial atrial arrhythmia risk.',
    'Educational estimate only; does not substitute for 12-lead ECG or CHA2DS2-VASc assessment.',
    '[{"pmid": "22690879", "title": "Genetic polymorphisms for estimating risk of atrial fibrillation"}]'::jsonb,
    true
),
(
    'HFE_IRON_v1.0',
    'hereditary_hemochromatosis',
    'Version 1.0 (ClinVar HFE Screen)',
    'pathogenic_variant_screening',
    'Screens HFE C282Y (rs1800562) and H63D (rs1799945) germline variants for iron-overload predisposition.',
    'Adults evaluating hereditary hemochromatosis genetic predisposition.',
    'Clinical diagnosis requires fasting transferrin saturation and serum ferritin laboratory testing.',
    '[{"pmid": "11812557", "title": "HFE C282Y hemochromatosis association"}, {"pmid": "37176017", "title": "HFE H63D clinical evaluation"}]'::jsonb,
    true
),
(
    'AMD_COMPOSITE_v1.0',
    'age_related_macular_degeneration',
    'Version 1.0 (Complement & ARMS2 Composite)',
    'polygenic_lifestyle_composite',
    'Combines CFH (rs1061170), ARMS2 (rs10490924), and C3 (rs2230199) complement loci with tobacco smoking and family history.',
    'Adults evaluating macular degeneration susceptibility.',
    'Does not replace dilated retinal examination or optical coherence tomography (OCT).',
    '[{"pmid": "16360656", "title": "CFH Y402H and AMD"}, {"pmid": "17569110", "title": "C3 and ARMS2 variants in AMD"}]'::jsonb,
    true
),
(
    'AATD_SERPINA1_v1.0',
    'alpha_1_antitrypsin_deficiency',
    'Version 1.0 (ClinVar SERPINA1 Screen)',
    'pathogenic_variant_screening',
    'Screens SERPINA1 Pi*Z (rs28929474) and Pi*S (rs17580) alleles for pulmonary and hepatic deficiency risk.',
    'Adults evaluating alpha-1 antitrypsin deficiency predisposition.',
    'Rare null SERPINA1 variants require serum AAT quantification and phenotyping.',
    '[{"pmid": "23696881", "title": "SERPINA1 Pi*Z deficiency outcomes"}, {"pmid": "37651347", "title": "Population-scale SERPINA1 variant analysis"}]'::jsonb,
    true
)
ON CONFLICT (id) DO NOTHING;
