-- ============================================================================
-- GENIRISK SEED DATA: DISEASE CATALOG & RISK MODEL VERSIONS
-- Curated evidence-based clinical genetics data from ClinVar, GWAS Catalog,
-- CDC, AHA, and NCCN clinical guidelines.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. DISEASE CATALOG SEED DATA
-- ----------------------------------------------------------------------------

INSERT INTO public.disease_catalog (
    id, name, category, overview, biological_basis, key_genes, symptoms,
    risk_factors, prevention_guidelines, screening_recommendations,
    consultation_advice, evidence_sources, last_reviewed_date
) VALUES 
(
    'type_2_diabetes',
    'Type 2 Diabetes Mellitus',
    'Cardiometabolic',
    'Type 2 Diabetes Mellitus (T2D) is a chronic metabolic disorder characterized by high blood glucose levels, progressive insulin resistance, and relative impairment in insulin secretion by pancreatic beta cells.',
    'T2D is polygenic with heritability estimated between 30% and 70%. Genetic variations affect pancreatic beta-cell function, insulin signaling pathways, and adipogenesis. Notable loci include TCF7L2 (encoding transcription factor 7-like 2, regulating glucagon-like peptide-1), KCNQ1, and PPARG.',
    ARRAY['TCF7L2', 'PPARG', 'KCNQ1', 'SLC30A8', 'FTO', 'IRS1'],
    ARRAY['Increased thirst (polydipsia)', 'Frequent urination (polyuria)', 'Unexplained fatigue', 'Blurred vision', 'Slow-healing sores or frequent infections'],
    ARRAY['Elevated BMI / Adiposity (especially visceral fat)', 'Physical inactivity', 'High refined-carbohydrate and ultra-processed food diet', 'First-degree relative with Type 2 Diabetes', 'Age > 45 years', 'Gestational diabetes history'],
    ARRAY['Achieve and maintain 5-7% weight reduction if overweight', 'Engage in at least 150 minutes of moderate aerobic exercise weekly', 'Adopt a Mediterranean or high-fiber whole-food plant-predominant dietary pattern', 'Limit sugar-sweetened beverages and ultra-processed foods', 'Target 7-9 hours of consistent quality sleep nightly'],
    ARRAY['Fasting plasma glucose (FPG) or Glycated Hemoglobin (HbA1c) every 3 years starting at age 35, or earlier if BMI >= 25 with family history or elevated polygenic risk (ADA Guidelines).'],
    'Consult your primary care physician or an endocrinologist for clinical blood glucose testing (HbA1c). Discuss your lifestyle and family history to establish an individualized surveillance plan.',
    '[{"source": "American Diabetes Association (ADA) Standards of Care 2024", "url": "https://diabetesjournals.org/care"}, {"source": "GWAS Catalog: Polygenic risk for T2D (DIAMANTE Consortium)", "pmid": "30297969"}]'::jsonb,
    '2026-05-15'
),
(
    'coronary_artery_disease',
    'Coronary Artery Disease (CAD)',
    'Cardiovascular',
    'Coronary Artery Disease is the leading cause of mortality worldwide, occurring when atheromatous plaques accumulate within coronary arteries, impeding blood flow to myocardial tissue and potentially precipitating myocardial infarction.',
    'CAD etiology involves complex interactions between polygenic architecture (over 200 validated GWAS loci), lipid metabolism, chronic vascular endothelial inflammation, and arterial thrombosis. The chromosome 9p21.3 locus (near CDKN2A/B) is the strongest validated common genetic determinant.',
    ARRAY['9p21.3 (rs10757278)', 'LPA (Apolipoprotein a)', 'APOE', 'LDLR', 'PCSK9', 'SORT1'],
    ARRAY['Angina or chest tightness upon exertion', 'Shortness of breath', 'Pain radiating to neck, jaw, shoulder, or left arm', 'Cold sweats and nausea', 'Decreased exercise tolerance'],
    ARRAY['Elevated ApoB and LDL cholesterol', 'Cigarette smoking or tobacco use', 'Hypertension (BP >= 130/80 mmHg)', 'Sedentary lifestyle and abdominal obesity', 'Family history of premature CAD (<55 in male, <65 in female 1st-degree relative)'],
    ARRAY['Complete tobacco cessation and avoidance of secondhand smoke', 'Maintain blood pressure below 120/80 mmHg with diet and medical management', 'Consume a heart-healthy diet rich in legumes, vegetables, extra virgin olive oil, and nuts', 'Maintain regular aerobic and resistance physical conditioning'],
    ARRAY['AHA/ACC recommends lipid panel screening every 4-6 years starting at age 20. Consider Coronary Artery Calcium (CAC) scoring for borderline-to-intermediate risk individuals with strong family or polygenic predisposition.'],
    'Schedule a consultation with a cardiologist or primary care provider. If experiencing acute chest pain, tightness, or shortness of breath, seek emergency medical care immediately.',
    '[{"source": "AHA/ACC Guideline on Primary Prevention of Cardiovascular Disease", "pmid": "30879355"}, {"source": "CARDIoGRAMplusC4D Consortium: Large-scale association analysis", "pmid": "23202125"}]'::jsonb,
    '2026-06-20'
),
(
    'hereditary_breast_ovarian_cancer',
    'Hereditary Breast and Ovarian Cancer Syndrome (HBOC)',
    'Oncology',
    'HBOC is an autosomal dominant hereditary cancer predisposition syndrome primarily associated with pathogenic or likely pathogenic germline mutations in the tumor suppressor genes BRCA1 and BRCA2.',
    'BRCA1 and BRCA2 proteins are critical components of the homologous recombination repair pathway for DNA double-strand breaks. Loss-of-function variants lead to genomic instability and a lifetime breast cancer risk of 45-72% and ovarian cancer risk of 11-44%.',
    ARRAY['BRCA1', 'BRCA2', 'PALB2', 'CHEK2', 'ATM', 'TP53'],
    ARRAY['Palpable breast lump or thickening', 'Unexplained change in breast skin texture, dimpling, or nipple inversion', 'Abdominal bloating, pelvic fullness, or early satiety (ovarian cancer presentation)', 'Spontaneous nipple discharge'],
    ARRAY['Pathogenic germline variant in BRCA1/2 or PALB2', 'Multiple close relatives diagnosed with breast cancer, particularly at age < 50', 'Family history of ovarian, pancreatic, or metastatic prostate cancer', 'Ashkenazi Jewish ancestry (higher founder mutation prevalence)'],
    ARRAY['High-risk surveillance protocol (annual breast MRI alternating with mammography)', 'Risk-reducing salpingo-oophorectomy (RRSO) between ages 35-45 upon completing childbearing', 'Discussion of risk-reducing medications (selective estrogen receptor modulators or aromatase inhibitors)'],
    ARRAY['NCCN Guidelines recommend annual breast MRI with contrast starting at age 25, adding annual mammography at age 30 for confirmed BRCA carriers or individuals with >20% lifetime risk calculated by validated models.'],
    'If you have a personal or family history suggestive of HBOC, consultation with a board-certified Genetic Counselor (CGC) or clinical geneticist is strongly recommended prior to ordering diagnostic testing.',
    '[{"source": "National Comprehensive Cancer Network (NCCN) Guidelines: Genetic/Familial High-Risk Assessment: Breast, Ovarian, and Pancreatic v3.2024", "url": "https://www.nccn.org"}, {"source": "ClinVar Variation Database (NCBI)", "url": "https://www.ncbi.nlm.nih.gov/clinvar"}]'::jsonb,
    '2026-08-10'
),
(
    'familial_hypercholesterolemia',
    'Familial Hypercholesterolemia (FH)',
    'Cardiometabolic',
    'Familial Hypercholesterolemia is an inherited metabolic disorder characterized by severely elevated circulating low-density lipoprotein cholesterol (LDL-C) from birth, leading to premature atherosclerotic cardiovascular disease.',
    'FH is most commonly caused by loss-of-function mutations in the LDLR gene (encoding the LDL receptor), or pathogenic variants in APOB (reducing LDL binding) or PCSK9 (causing gain-of-function degradation of LDLR). Heterozygote prevalence is approximately 1 in 250 individuals.',
    ARRAY['LDLR', 'APOB', 'PCSK9', 'LDLRAP1'],
    ARRAY['Tendon xanthomas (swelling on Achilles tendons or extensor tendons of the hand)', 'Xanthelasma (cholesterol deposits around eyelids)', 'Arcus cornealis (grey or white ring around corneal periphery before age 45)', 'Early angina or myocardial infarction'],
    ARRAY['Confirmed pathogenic variant in LDLR, APOB, or PCSK9', 'Untreated LDL-C > 190 mg/dL in adults or > 160 mg/dL in children', 'First-degree relative with early coronary events or confirmed FH diagnosis'],
    ARRAY['Early initiation of high-intensity statin therapy, often combined with ezetimibe and PCSK9 inhibitors', 'Cardioprotective low-saturated-fat diet', 'Rigorous avoidance of tobacco and management of other cardiovascular risk factors'],
    ARRAY['Universal cascade lipid testing of all first-degree relatives of affected individuals. Pediatric screening recommended between ages 9-11.'],
    'A lipid specialist or clinical lipidologist should be consulted for comprehensive lipid panel evaluation, cardiovascular risk stratification, and cascade screening coordination for family members.',
    '[{"source": "American Heart Association Scientific Statement: Familial Hypercholesterolemia", "pmid": "25934570"}, {"source": "FH Foundation Diagnostic Guidelines", "url": "https://thefhfoundation.org"}]'::jsonb,
    '2026-04-12'
),
(
    'lynch_syndrome_colorectal',
    'Lynch Syndrome (Hereditary Nonpolyposis Colorectal Cancer)',
    'Oncology',
    'Lynch Syndrome is the most common hereditary colorectal cancer syndrome, predisposing carriers to colorectal, endometrial, ovarian, gastric, and other epithelial malignancies.',
    'Caused by germline pathogenic variants in DNA mismatch repair (MMR) genes: MLH1, MSH2, MSH6, and PMS2, or deletions in EPCAM leading to MSH2 hypermethylation. Defective MMR leads to microsatellite instability (MSI-High) and rapid adenoma-to-carcinoma progression.',
    ARRAY['MLH1', 'MSH2', 'MSH6', 'PMS2', 'EPCAM'],
    ARRAY['Change in bowel habits lasting more than several weeks', 'Rectal bleeding or dark blood in stool', 'Persistent abdominal discomfort, cramps, or gas', 'Unexplained iron-deficiency anemia or weight loss'],
    ARRAY['Germline mutation in MLH1, MSH2, MSH6, or PMS2', 'Personal or family history fulfilling Amsterdam II or revised Bethesda criteria', 'Colorectal cancer diagnosed at age < 50 in close relatives'],
    ARRAY['Frequent high-quality surveillance colonoscopy with chromoendoscopy', 'Discussion of daily low-dose aspirin chemoprevention (CAPP2 trial evidence)', 'Risk-reducing total abdominal hysterectomy and bilateral salpingo-oophorectomy after childbearing'],
    ARRAY['High-resolution colonoscopy every 1-2 years starting at age 20-25 (for MLH1/MSH2) or 30-35 (for MSH6/PMS2), or 2-5 years before the earliest colorectal cancer diagnosis in the family.'],
    'Individuals with suspected Lynch Syndrome should undergo formal genetic counseling and discussion of germline multi-gene panel testing and cascade testing of at-risk relatives.',
    '[{"source": "NCCN Guidelines: Genetic/Familial High-Risk Assessment: Colorectal v2.2024", "url": "https://www.nccn.org"}, {"source": "Collaborative Group of the Americas on Inherited Gastrointestinal Cancer (CGA-IGC)", "pmid": "34433583"}]'::jsonb,
    '2026-07-04'
),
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
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    category = EXCLUDED.category,
    overview = EXCLUDED.overview,
    biological_basis = EXCLUDED.biological_basis,
    key_genes = EXCLUDED.key_genes,
    symptoms = EXCLUDED.symptoms,
    risk_factors = EXCLUDED.risk_factors,
    prevention_guidelines = EXCLUDED.prevention_guidelines,
    screening_recommendations = EXCLUDED.screening_recommendations,
    consultation_advice = EXCLUDED.consultation_advice,
    evidence_sources = EXCLUDED.evidence_sources,
    last_reviewed_date = EXCLUDED.last_reviewed_date;

-- ----------------------------------------------------------------------------
-- 2. ASSESSMENT MODEL VERSIONS SEED DATA
-- ----------------------------------------------------------------------------

INSERT INTO public.assessment_model_versions (
    id, disease_id, version_label, model_type, provenance, target_population,
    assumptions_and_limitations, scientific_references, is_active
) VALUES 
(
    'T2D_COMPOSITE_v1.0',
    'type_2_diabetes',
    'Version 1.0 (DIAMANTE/ADA Composite)',
    'polygenic_lifestyle_composite',
    'Combines validated common GWAS risk alleles (TCF7L2 rs7903146, PPARG rs1801282, KCNQ1 rs2237892, SLC30A8 rs13266634) with empirical multi-factor lifestyle metrics (BMI, physical activity, diet, sleep) and first-degree family history multiplier.',
    'Adults aged 18-80. Calibrated predominantly on multi-ancestry GWAS populations with highest statistical power in European and East Asian cohorts.',
    'Common polygenic variants individually convey modest relative risk increments. Missing lifestyle factors default to age/sex matched population medians with corresponding confidence downgrades. Not calibrated for monogenic diabetes (MODY) or type 1 diabetes.',
    '[{"pmid": "30297969", "title": "DIAMANTE Consortium Type 2 Diabetes GWAS"}, {"pmid": "29089912", "title": "Genetic risk, adherence to a healthy lifestyle, and T2D"}]'::jsonb,
    true
),
(
    'CAD_COMPOSITE_v1.0',
    'coronary_artery_disease',
    'Version 1.0 (CARDIoGRAM/AHA Integrated)',
    'polygenic_lifestyle_composite',
    'Synthesizes validated 9p21.3 risk locus (rs10757278), LPA locus (rs10455872), APOE epsilon alleles, combined with cardiovascular lifestyle factors (smoking status, physical activity, diet) and premature CAD family pedigree.',
    'Adults aged 20-79 without prior documented clinical myocardial infarction or coronary revascularization.',
    'Does not replace formal clinical risk calculators that incorporate laboratory LDL-C, HDL-C, and systolic BP. Intended solely for educational risk stratifications and lifestyle motivation.',
    '[{"pmid": "23202125", "title": "CARDIoGRAMplusC4D GWAS meta-analysis"}, {"pmid": "27848917", "title": "Genetic risk, lifestyle, and coronary artery disease (Khera et al.)"}]'::jsonb,
    true
),
(
    'HBOC_BRCA_v1.0',
    'hereditary_breast_ovarian_cancer',
    'Version 1.0 (ClinVar / NCCN Monogenic Screening)',
    'pathogenic_variant_screening',
    'Strict rules-based pathogenic and likely-pathogenic variant identification in BRCA1 and BRCA2 using ClinVar expert-panel consensus annotations. Incorporates maternal and paternal family history of breast and ovarian malignancies.',
    'Adults seeking educational insight into hereditary cancer predisposition. High clinical relevance for individuals with familial cancer clustering.',
    'Identifies known documented pathogenic single nucleotide variants and small indels. Whole VCF files without deep exon coverage or copy number variation (CNV) analysis cannot rule out large genomic rearrangements. Variants of Uncertain Significance (VUS) are reported as unclassified.',
    '[{"pmid": "29084231", "title": "ClinVar: public archive of interpretations of clinically relevant variants"}, {"pmid": "33946282", "title": "NCCN Clinical Practice Guidelines in Oncology: Genetic/Familial High-Risk Assessment"}]'::jsonb,
    true
),
(
    'FH_LDLR_v1.0',
    'familial_hypercholesterolemia',
    'Version 1.0 (Dutch Lipid / ClinVar Variant Engine)',
    'pathogenic_variant_screening',
    'Screens for documented high-impact pathogenic variants in LDLR, APOB (e.g. Arg3527Gln), and PCSK9, mapped against ClinVar clinical evidence. Analyzes first-degree family hypercholesterolemia history.',
    'Adults and adolescents with suspected familial elevation of LDL cholesterol or strong family history of premature cardiovascular events.',
    'Failure to detect a pathogenic variant does not exclude clinical familial hypercholesterolemia due to polygenic hypercholesterolemia or deep intronic variants.',
    '[{"pmid": "25934570", "title": "AHA Scientific Statement on Familial Hypercholesterolemia"}, {"pmid": "31447012", "title": "Clinical utility of genetic testing for FH"}]'::jsonb,
    true
),
(
    'LYNCH_v1.0',
    'lynch_syndrome_colorectal',
    'Version 1.0 (InSiGHT / ClinVar Mismatch Repair Engine)',
    'pathogenic_variant_screening',
    'Screens MLH1, MSH2, MSH6, and PMS2 for high-penetrance germline truncating, frameshift, and ClinVar-classified pathogenic variants.',
    'Individuals with personal or family history of colorectal, endometrial, or related gastrointestinal cancers.',
    'Does not detect EPCAM large deletions unless structural variant calls are present in the VCF file. Clinical diagnosis requires formal tumor IHC/MSI testing and CLIA-certified confirmatory sequencing.',
    '[{"pmid": "24362816", "title": "InSiGHT database guidelines for mismatch repair gene variant interpretation"}, {"pmid": "34433583", "title": "CGA-IGC consensus guidelines on Lynch Syndrome"}]'::jsonb,
    true
),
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
ON CONFLICT (id) DO UPDATE SET
    version_label = EXCLUDED.version_label,
    model_type = EXCLUDED.model_type,
    provenance = EXCLUDED.provenance,
    target_population = EXCLUDED.target_population,
    assumptions_and_limitations = EXCLUDED.assumptions_and_limitations,
    scientific_references = EXCLUDED.scientific_references,
    is_active = EXCLUDED.is_active;
