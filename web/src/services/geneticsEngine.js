// Evidence-based VCF Parser, ClinVar/GWAS Catalog & Multi-Factorial Risk Engine
// Mirrors backend/app/genetics and backend/app/risk_engine deterministically.

export const SAMPLE_SYNTHETIC_VCF = `##fileformat=VCFv4.2
##fileDate=20261029
##source=GeneRiskSyntheticGenerator_v1.0
##reference=GRCh38
##NOTICE=THIS_FILE_CONTAINS_SYNTHETIC_DATA_FOR_TESTING_PURPOSES_ONLY_NOT_A_REAL_PATIENT
#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO\tFORMAT\tSYNTHETIC_SAMPLE_01
chr10\t112998590\trs7903146\tC\tT\t99\tPASS\tAF=0.30;ANNOT=TCF7L2_T2D_RiskAllele\tGT:DP:GQ\t0/1:45:99
chr3\t12351626\trs1801282\tC\tG\t99\tPASS\tAF=0.12;ANNOT=PPARG_Pro12Ala\tGT:DP:GQ\t0/0:40:99
chr11\t2845453\trs2237892\tC\tT\t95\tPASS\tAF=0.28;ANNOT=KCNQ1_T2D\tGT:DP:GQ\t0/1:38:95
chr8\t117172551\trs13266634\tC\tT\t99\tPASS\tAF=0.32;ANNOT=SLC30A8_T2D\tGT:DP:GQ\t0/0:42:99
chr9\t22124477\trs10757278\tA\tG\t99\tPASS\tAF=0.48;ANNOT=9p21_CAD_RiskAllele\tGT:DP:GQ\t1/1:50:99
chr6\t160589666\trs10455872\tA\tG\t90\tPASS\tAF=0.07;ANNOT=LPA_Elevated_Lpa\tGT:DP:GQ\t0/0:36:90
chr19\t44908684\trs429358\tT\tC\t99\tPASS\tAF=0.15;ANNOT=APOE_e4_CAD_Risk\tGT:DP:GQ\t0/1:48:99
chr17\t43071077\tVCV000017658\tG\tA\t99\tPASS\tAF=0.001;ANNOT=BRCA1_c.5266dupC_Pathogenic\tGT:DP:GQ\t0/0:55:99
chr13\t32340300\tVCV000055407\tCT\tC\t99\tPASS\tAF=0.001;ANNOT=BRCA2_c.5946delT_Pathogenic\tGT:DP:GQ\t0/0:60:99
chr19\t11116960\tVCV000003714\tG\tA\t99\tPASS\tAF=0.0005;ANNOT=LDLR_FH_Pathogenic\tGT:DP:GQ\t0/0:52:99
chr3\t36993356\tVCV000089452\tG\tA\t99\tPASS\tAF=0.0002;ANNOT=MLH1_Lynch_Pathogenic\tGT:DP:GQ\t0/0:48:99
chr2\t21002598\tVCV000030584\tC\tT\t99\tPASS\tAF=0.0004;ANNOT=APOB_FH_Pathogenic\tGT:DP:GQ\t0/0:50:99`;

export const ANNOTATED_VARIANTS = [
  {
    variant_id: 'rs7903146', gene: 'TCF7L2', disease_id: 'type_2_diabetes',
    chrom_grch38: 'chr10', pos_grch38: 112998590, chrom_grch37: 'chr10', pos_grch37: 114758349,
    ref: 'C', alt: 'T', odds_ratio: 1.37, clinical_significance: 'Risk Allele',
    source_db: 'GWAS Catalog', pubmed_citation: 'PMID:16415884',
    effect_description: 'Strongest validated common polygenic risk allele for T2D. T allele impairs beta-cell insulin secretion.'
  },
  {
    variant_id: 'rs1801282', gene: 'PPARG', disease_id: 'type_2_diabetes',
    chrom_grch38: 'chr3', pos_grch38: 12351626, chrom_grch37: 'chr3', pos_grch37: 12393125,
    ref: 'C', alt: 'G', odds_ratio: 1.14, clinical_significance: 'Risk Allele',
    source_db: 'GWAS Catalog', pubmed_citation: 'PMID:9758611',
    effect_description: 'Pro12Ala missense variant associated with insulin sensitivity modulation.'
  },
  {
    variant_id: 'rs2237892', gene: 'KCNQ1', disease_id: 'type_2_diabetes',
    chrom_grch38: 'chr11', pos_grch38: 2845453, chrom_grch37: 'chr11', pos_grch37: 2866504,
    ref: 'C', alt: 'T', odds_ratio: 1.25, clinical_significance: 'Risk Allele',
    source_db: 'GWAS Catalog', pubmed_citation: 'PMID:18711367',
    effect_description: 'Intronic variant in voltage-gated potassium channel subunit; associated with beta-cell glucose response.'
  },
  {
    variant_id: 'rs13266634', gene: 'SLC30A8', disease_id: 'type_2_diabetes',
    chrom_grch38: 'chr8', pos_grch38: 117172551, chrom_grch37: 'chr8', pos_grch37: 118185012,
    ref: 'C', alt: 'T', odds_ratio: 1.15, clinical_significance: 'Risk Allele',
    source_db: 'GWAS Catalog', pubmed_citation: 'PMID:17293876',
    effect_description: 'Zinc transporter 8 variant in pancreatic islet secretory granules.'
  },
  {
    variant_id: 'rs10757278', gene: '9p21.3 / CDKN2B-AS1', disease_id: 'coronary_artery_disease',
    chrom_grch38: 'chr9', pos_grch38: 22124477, chrom_grch37: 'chr9', pos_grch37: 22124477,
    ref: 'A', alt: 'G', odds_ratio: 1.29, clinical_significance: 'Risk Allele',
    source_db: 'GWAS Catalog', pubmed_citation: 'PMID:17478679',
    effect_description: 'Prominent 9p21 locus variant; G allele increases risk of coronary atherosclerosis.'
  },
  {
    variant_id: 'rs10455872', gene: 'LPA', disease_id: 'coronary_artery_disease',
    chrom_grch38: 'chr6', pos_grch38: 160589666, chrom_grch37: 'chr6', pos_grch37: 161010189,
    ref: 'A', alt: 'G', odds_ratio: 1.57, clinical_significance: 'Risk Allele',
    source_db: 'GWAS Catalog', pubmed_citation: 'PMID:20032323',
    effect_description: 'Associated with elevated circulating Lipoprotein(a) levels and coronary events.'
  },
  {
    variant_id: 'rs429358', gene: 'APOE', disease_id: 'coronary_artery_disease',
    chrom_grch38: 'chr19', pos_grch38: 44908684, chrom_grch37: 'chr19', pos_grch37: 45411941,
    ref: 'T', alt: 'C', odds_ratio: 1.42, clinical_significance: 'Risk Allele',
    source_db: 'ClinVar / GWAS Catalog', pubmed_citation: 'PMID:19363537',
    effect_description: 'Defines the APOE-epsilon 4 isoform; promotes elevated LDL cholesterol and vascular atherogenesis.'
  },
  {
    variant_id: 'VCV000017658', gene: 'BRCA1', disease_id: 'hereditary_breast_ovarian_cancer',
    chrom_grch38: 'chr17', pos_grch38: 43071077, chrom_grch37: 'chr17', pos_grch37: 41215942,
    ref: 'G', alt: 'A', odds_ratio: 15.0, clinical_significance: 'Pathogenic',
    source_db: 'ClinVar', pubmed_citation: 'PMID:29084231',
    effect_description: 'BRCA1 c.5266dupC founder frameshift mutation resulting in impaired homologous recombination repair.'
  },
  {
    variant_id: 'VCV000055407', gene: 'BRCA2', disease_id: 'hereditary_breast_ovarian_cancer',
    chrom_grch38: 'chr13', pos_grch38: 32340300, chrom_grch37: 'chr13', pos_grch37: 32914437,
    ref: 'CT', alt: 'C', odds_ratio: 12.0, clinical_significance: 'Pathogenic',
    source_db: 'ClinVar', pubmed_citation: 'PMID:29084231',
    effect_description: 'BRCA2 c.5946delT frameshift mutation conferring high lifetime breast and ovarian cancer risk.'
  },
  {
    variant_id: 'VCV000003714', gene: 'LDLR', disease_id: 'familial_hypercholesterolemia',
    chrom_grch38: 'chr19', pos_grch38: 11116960, chrom_grch37: 'chr19', pos_grch37: 11224097,
    ref: 'G', alt: 'A', odds_ratio: 10.0, clinical_significance: 'Pathogenic',
    source_db: 'ClinVar', pubmed_citation: 'PMID:25934570',
    effect_description: 'LDLR p.Cys681Tyr disrupts hepatic LDL endocytosis, triggering severe hypercholesterolemia.'
  },
  {
    variant_id: 'VCV000030584', gene: 'APOB', disease_id: 'familial_hypercholesterolemia',
    chrom_grch38: 'chr2', pos_grch38: 21002598, chrom_grch37: 'chr2', pos_grch37: 21229160,
    ref: 'C', alt: 'T', odds_ratio: 8.0, clinical_significance: 'Pathogenic',
    source_db: 'ClinVar', pubmed_citation: 'PMID:25934570',
    effect_description: 'APOB p.Arg3527Gln disrupts LDL binding to LDLR.'
  },
  {
    variant_id: 'VCV000089452', gene: 'MLH1', disease_id: 'lynch_syndrome_colorectal',
    chrom_grch38: 'chr3', pos_grch38: 36993356, chrom_grch37: 'chr3', pos_grch37: 37038166,
    ref: 'G', alt: 'A', odds_ratio: 14.0, clinical_significance: 'Pathogenic',
    source_db: 'ClinVar', pubmed_citation: 'PMID:24362816',
    effect_description: 'MLH1 splice donor mutation impairing DNA mismatch repair.'
  }
];

export const DISEASE_CATALOG = {
  type_2_diabetes: {
    id: 'type_2_diabetes',
    name: 'Type 2 Diabetes Mellitus',
    category: 'Cardiometabolic',
    overview: 'Type 2 Diabetes Mellitus (T2D) is a chronic metabolic disorder characterized by persistent hyperglycemia, progressive insulin resistance, and impaired pancreatic beta-cell insulin secretion.',
    biological_basis: 'Polygenic heritability (30-70%) involving pancreatic beta-cell function, insulin signaling, and adipocyte metabolism. Key validated GWAS loci include TCF7L2, KCNQ1, and PPARG.',
    key_genes: ['TCF7L2', 'PPARG', 'KCNQ1', 'SLC30A8', 'FTO', 'IRS1'],
    symptoms: ['Increased thirst (polydipsia)', 'Frequent urination (polyuria)', 'Unexplained fatigue', 'Blurred vision', 'Slow-healing sores'],
    risk_factors: ['Elevated BMI (>= 25 kg/m2)', 'Sedentary lifestyle', 'First-degree relative with T2D', 'Age > 45', 'High refined-carbohydrate diet'],
    prevention_guidelines: ['Target 5-7% weight reduction if overweight', '150+ minutes of moderate aerobic activity weekly', 'Mediterranean or plant-predominant dietary pattern', '7-9 hours sleep nightly'],
    screening_recommendations: ['ADA recommends Fasting Plasma Glucose or HbA1c screening every 3 years starting at age 35, or earlier with risk factors.'],
    consultation_advice: 'Consult your primary care physician for clinical HbA1c testing and an individualized surveillance plan.',
    evidence_sources: [
      { source: 'ADA Standards of Care 2024', url: 'https://diabetesjournals.org/care' },
      { source: 'DIAMANTE Consortium T2D GWAS', pmid: '30297969' }
    ],
    last_reviewed_date: '2026-05-15'
  },
  coronary_artery_disease: {
    id: 'coronary_artery_disease',
    name: 'Coronary Artery Disease (CAD)',
    category: 'Cardiovascular',
    overview: 'Coronary Artery Disease is caused by atheromatous plaque accumulation within coronary arteries, obstructing myocardial perfusion.',
    biological_basis: 'Polygenic architecture (>200 loci), lipid metabolism, and endothelial inflammation. Strongest common locus is 9p21.3 (rs10757278).',
    key_genes: ['9p21.3 (rs10757278)', 'LPA', 'APOE', 'LDLR', 'PCSK9'],
    symptoms: ['Chest tightness or pressure upon exertion', 'Shortness of breath', 'Pain radiating to jaw, neck, shoulder or left arm', 'Diaphoresis and nausea'],
    risk_factors: ['Elevated LDL-C and ApoB', 'Tobacco smoking', 'Hypertension', 'Sedentary lifestyle', 'Premature CAD family history (<55 in males, <65 in females)'],
    prevention_guidelines: ['Tobacco cessation', 'Maintain BP < 120/80 mmHg', 'Cardioprotective diet rich in fiber and unsaturated fats', 'Regular aerobic and resistance conditioning'],
    screening_recommendations: ['AHA lipid panel every 4-6 years starting at age 20. Consider CAC score for intermediate-risk individuals.'],
    consultation_advice: 'Schedule an evaluation with your physician or cardiologist. For acute chest pain or pressure, seek emergency medical care immediately.',
    evidence_sources: [
      { source: 'AHA/ACC Primary Prevention Guideline', pmid: '30879355' },
      { source: 'CARDIoGRAMplusC4D Consortium', pmid: '23202125' }
    ],
    last_reviewed_date: '2026-06-20'
  },
  hereditary_breast_ovarian_cancer: {
    id: 'hereditary_breast_ovarian_cancer',
    name: 'Hereditary Breast and Ovarian Cancer Syndrome (HBOC)',
    category: 'Oncology',
    overview: 'Autosomal dominant hereditary cancer predisposition syndrome caused by loss-of-function germline mutations in BRCA1 or BRCA2 genes.',
    biological_basis: 'Defective homologous recombination repair of DNA double-strand breaks leads to genomic instability and a 45-72% lifetime breast cancer risk and 11-44% ovarian cancer risk.',
    key_genes: ['BRCA1', 'BRCA2', 'PALB2', 'CHEK2', 'ATM'],
    symptoms: ['Palpable breast lump', 'Breast skin changes or nipple retraction', 'Pelvic fullness or persistent abdominal bloating (ovarian)'],
    risk_factors: ['Pathogenic variant in BRCA1/2', 'Multiple relatives with breast cancer < age 50', 'Family history of ovarian, pancreatic or prostate cancer', 'Ashkenazi Jewish heritage'],
    prevention_guidelines: ['High-risk breast surveillance (annual MRI + mammogram)', 'Risk-reducing salpingo-oophorectomy after childbearing', 'Risk-reducing chemoprevention'],
    screening_recommendations: ['NCCN Guidelines: Annual breast MRI starting at age 25, annual mammogram starting at age 30 for confirmed pathogenic variant carriers.'],
    consultation_advice: 'Consultation with a board-certified Genetic Counselor (CGC) is recommended prior to confirmatory diagnostic testing.',
    evidence_sources: [
      { source: 'NCCN Genetic/Familial High-Risk: Breast & Ovarian', url: 'https://www.nccn.org' },
      { source: 'ClinVar Expert Panel', url: 'https://www.ncbi.nlm.nih.gov/clinvar' }
    ],
    last_reviewed_date: '2026-08-10'
  },
  familial_hypercholesterolemia: {
    id: 'familial_hypercholesterolemia',
    name: 'Familial Hypercholesterolemia (FH)',
    category: 'Cardiometabolic',
    overview: 'Inherited metabolic disorder characterized by severely elevated LDL cholesterol from birth and high risk of premature atherosclerosis.',
    biological_basis: 'Mutations in LDLR (LDL receptor), APOB, or PCSK9 causing defective clearance of LDL particles from plasma.',
    key_genes: ['LDLR', 'APOB', 'PCSK9', 'LDLRAP1'],
    symptoms: ['Tendon xanthomas', 'Xanthelasmas', 'Arcus cornealis before age 45', 'Premature angina'],
    risk_factors: ['Pathogenic variant in LDLR/APOB/PCSK9', 'Untreated LDL-C > 190 mg/dL', 'Family history of early coronary heart disease'],
    prevention_guidelines: ['Early initiation of high-intensity statin therapy +/- ezetimibe/PCSK9i', 'Low saturated fat diet', 'Avoidance of tobacco'],
    screening_recommendations: ['Cascade lipid testing of first-degree relatives. Universal screening in children between ages 9-11.'],
    consultation_advice: 'Consult a lipidologist or cardiologist for specialized cardiovascular risk management and family cascade testing.',
    evidence_sources: [
      { source: 'AHA Statement on Familial Hypercholesterolemia', pmid: '25934570' }
    ],
    last_reviewed_date: '2026-04-12'
  },
  lynch_syndrome_colorectal: {
    id: 'lynch_syndrome_colorectal',
    name: 'Lynch Syndrome (Hereditary Colorectal Cancer)',
    category: 'Oncology',
    overview: 'Autosomal dominant condition predisposing carriers to colorectal, endometrial, ovarian, and other gastrointestinal malignancies.',
    biological_basis: 'Germline pathogenic variants in DNA mismatch repair (MMR) genes MLH1, MSH2, MSH6, PMS2 leading to microsatellite instability (MSI-High).',
    key_genes: ['MLH1', 'MSH2', 'MSH6', 'PMS2', 'EPCAM'],
    symptoms: ['Persistent change in bowel habits', 'Hematochezia or melena', 'Unexplained iron-deficiency anemia', 'Unexplained weight loss'],
    risk_factors: ['Pathogenic mutation in MMR gene', 'Fulfillment of Amsterdam II / Bethesda criteria', 'Multiple early-onset GI cancers in family'],
    prevention_guidelines: ['High-frequency colonoscopy surveillance', 'Aspirin chemoprevention', 'Risk-reducing gynecologic surgery post-childbearing'],
    screening_recommendations: ['High-quality colonoscopy every 1-2 years starting at age 20-25 (MLH1/MSH2) or 30-35 (MSH6/PMS2).'],
    consultation_advice: 'Undergo pre-test genetic counseling to review clinical pedigree and arrange CLIA-certified multi-gene panel sequencing.',
    evidence_sources: [
      { source: 'NCCN Colorectal Genetic High-Risk Guidelines', url: 'https://www.nccn.org' },
      { source: 'InSiGHT MMR Database', pmid: '24362816' }
    ],
    last_reviewed_date: '2026-07-04'
  }
};

const MODEL_META = {
  type_2_diabetes: { model_version_id: 'T2D_COMPOSITE_v1.0', name: 'Type 2 Diabetes Risk Model', baseline: 10.5, type: 'polygenic_lifestyle_composite', limitations: 'Educational risk stratification only. Not calibrated for MODY or Type 1 diabetes.' },
  coronary_artery_disease: { model_version_id: 'CAD_COMPOSITE_v1.0', name: 'CAD Composite Prediction Model', baseline: 12.0, type: 'polygenic_lifestyle_composite', limitations: 'Educational risk stratification only. Does not replace clinical ASCVD lipid/BP calculators.' },
  hereditary_breast_ovarian_cancer: { model_version_id: 'HBOC_BRCA_v1.0', name: 'HBOC Monogenic Variant Screen', baseline: 12.5, type: 'pathogenic_variant_screening', limitations: 'Screens targeted ClinVar SNVs/indels; does not detect large CNV deletions.' },
  familial_hypercholesterolemia: { model_version_id: 'FH_LDLR_v1.0', name: 'Familial Hypercholesterolemia Screen', baseline: 0.4, type: 'pathogenic_variant_screening', limitations: 'Absence of a detected variant does not rule out polygenic hypercholesterolemia.' },
  lynch_syndrome_colorectal: { model_version_id: 'LYNCH_v1.0', name: 'Lynch Syndrome DNA Mismatch Repair Screen', baseline: 4.2, type: 'pathogenic_variant_screening', limitations: 'Confirmatory diagnosis requires CLIA-certified clinical sequencing.' },
};

const TRANSITIONS = new Set(['AG', 'GA', 'CT', 'TC']);
const TRANSVERSIONS = new Set(['AC', 'CA', 'AT', 'TA', 'CG', 'GC', 'GT', 'TG']);

export function parseVcfText(text, targetAssembly = 'GRCh38') {
  let assembly = targetAssembly;
  let headerFound = false;
  let totalParsed = 0;
  let validVariants = 0;
  let skippedRecords = 0;
  let transitions = 0;
  let transversions = 0;
  const findings = [];

  const lines = text.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('##')) {
      const lower = line.toLowerCase();
      if (lower.includes('##reference=')) {
        if (lower.includes('grch38') || lower.includes('hg38')) assembly = 'GRCh38';
        else if (lower.includes('grch37') || lower.includes('hg19')) assembly = 'GRCh37';
      }
      continue;
    }
    if (line.startsWith('#CHROM')) {
      headerFound = true;
      continue;
    }
    if (!headerFound) {
      skippedRecords += 1;
      continue;
    }

    totalParsed += 1;
    const fields = line.split('\t');
    if (fields.length < 8) {
      skippedRecords += 1;
      continue;
    }

    const chrom = fields[0].trim();
    const pos = parseInt(fields[1].trim(), 10);
    const varId = fields[2].trim();
    const ref = fields[3].trim().toUpperCase();
    const alt = fields[4].trim().toUpperCase();
    if (Number.isNaN(pos) || pos <= 0 || !/^[ACGTN]+$/i.test(ref)) {
      skippedRecords += 1;
      continue;
    }

    const formatStr = fields.length >= 9 ? fields[8].trim() : 'GT';
    const sampleStr = fields.length >= 10 ? fields[9].trim() : '0/1';
    const gtIdx = formatStr.split(':').indexOf('GT');
    const rawGt = gtIdx >= 0 ? (sampleStr.split(':')[gtIdx] || './.') : '0/1';
    const alleles = [ref, ...alt.split(',')];
    const delim = rawGt.includes('/') ? '/' : (rawGt.includes('|') ? '|' : null);
    let decodedGt = rawGt;
    if (delim) {
      const parts = rawGt.split(delim);
      decodedGt = parts.map((p) => (/^\d+$/.test(p) && parseInt(p, 10) < alleles.length ? alleles[parseInt(p, 10)] : '.')).join('/');
    }

    validVariants += 1;
    if (ref.length === 1 && alt.length === 1) {
      const pair = ref + alt;
      if (TRANSITIONS.has(pair)) transitions += 1;
      else if (TRANSVERSIONS.has(pair)) transversions += 1;
    }

    const cleanChrom = chrom.startsWith('chr') ? chrom : `chr${chrom}`;
    const asmKey = assembly.toLowerCase();
    let match = ANNOTATED_VARIANTS.find(
      (v) => v[`chrom_${asmKey}`] === cleanChrom && v[`pos_${asmKey}`] === pos && v.ref === ref && v.alt === alt
    );
    if (!match && varId && varId !== '.') {
      match = ANNOTATED_VARIANTS.find((v) => v.variant_id.toLowerCase() === varId.toLowerCase());
    }
    if (match) {
      findings.push({
        id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
        variant_id: match.variant_id,
        gene_symbol: match.gene,
        disease_id: match.disease_id,
        chromosome: chrom,
        position: pos,
        reference_allele: ref,
        alternate_allele: alt,
        user_genotype: decodedGt,
        clinical_significance: match.clinical_significance,
        source_database: match.source_db,
        odds_ratio: match.odds_ratio,
        effect_description: match.effect_description,
        pubmed_citation: match.pubmed_citation,
      });
    }
  }

  return {
    assembly,
    total_parsed: totalParsed,
    valid_variants: validVariants,
    skipped_records: skippedRecords,
    ti_tv_ratio: transversions > 0 ? Math.round((transitions / transversions) * 100) / 100 : null,
    annotated_findings_count: findings.length,
    findings,
  };
}

export function calculateRiskAssessments({ userId, fileId = null, findings = [], lifestyle = null, familyHistory = [] }) {
  const now = new Date().toISOString();
  return Object.entries(MODEL_META).map(([diseaseId, meta]) => {
    const diseaseFindings = findings.filter((f) => f.disease_id === diseaseId);
    const baseline = meta.baseline;

    if (meta.type === 'pathogenic_variant_screening') {
      const carrier = diseaseFindings.find(
        (f) => ['Pathogenic', 'Likely Pathogenic'].includes(f.clinical_significance) && f.user_genotype.includes(f.alternate_allele)
      );
      const kwMap = {
        hereditary_breast_ovarian_cancer: ['breast', 'ovarian', 'brca'],
        familial_hypercholesterolemia: ['cholesterol', 'hypercholesterolemia', 'heart'],
        lynch_syndrome_colorectal: ['colon', 'colorectal', 'bowel', 'lynch'],
      };
      const famMatches = familyHistory.filter((fh) =>
        (kwMap[diseaseId] || []).some((kw) => (fh.condition_name || '').toLowerCase().includes(kw))
      );

      const category = carrier ? 'pathogenic_variant_detected' : (famMatches.length ? 'moderately_elevated' : 'average_population_risk');
      const rr = carrier ? Number((carrier.odds_ratio || 10).toFixed(2)) : (famMatches.length ? 2.1 : 1.0);
      const absRisk = carrier ? (diseaseId === 'hereditary_breast_ovarian_cancer' ? 58.0 : 50.0) : Math.round(Math.min(80, baseline * rr) * 10) / 10;
      const confidence = carrier ? 'high' : (diseaseFindings.length || familyHistory.length ? 'moderate' : 'limited_evidence');

      return {
        id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${diseaseId}`,
        user_id: userId,
        file_id: fileId,
        disease_id: diseaseId,
        disease_name: meta.name,
        model_version_id: meta.model_version_id,
        risk_category: category,
        relative_risk_ratio: rr,
        absolute_risk_percent: absRisk,
        population_baseline_percent: baseline,
        confidence_level: confidence,
        genetic_contribution_summary: carrier
          ? `Identified pathogenic variant ${carrier.variant_id} in ${carrier.gene_symbol}.`
          : 'No documented pathogenic variants identified at tested loci.',
        lifestyle_contribution_summary: 'Monogenic risk is primarily governed by inherited high-penetrance germline variation.',
        family_history_contribution_summary: famMatches.length
          ? `Documented family history in ${famMatches.length} relative(s).`
          : 'No specific first or second-degree family history reported.',
        contributing_factors: { model_type: meta.type, pathogenic_variant_detected: Boolean(carrier) },
        clinical_limitations: meta.limitations,
        actionable_recommendations: carrier
          ? ['Schedule a formal consultation with a board-certified Genetic Counselor.', 'Obtain CLIA-certified confirmatory testing.']
          : ['Review findings and family history during routine clinical checkups.'],
        findings: diseaseFindings,
        created_at: now,
      };
    }

    // Polygenic composite model
    let genMult = 1.0;
    let allelesCount = 0;
    for (const f of diseaseFindings) {
      const copies = (f.user_genotype || '').split('/').filter((a) => a === f.alternate_allele).length;
      if (copies > 0) {
        genMult *= Math.pow(f.odds_ratio || 1.2, copies);
        allelesCount += copies;
      }
    }
    genMult = Math.max(0.6, Math.min(3.5, genMult));

    let lifeMult = 1.0;
    if (lifestyle) {
      if (lifestyle.bmi >= 30) lifeMult *= diseaseId === 'type_2_diabetes' ? 1.8 : 1.3;
      else if (lifestyle.bmi >= 25) lifeMult *= diseaseId === 'type_2_diabetes' ? 1.3 : 1.15;
      if ((lifestyle.smoking_status || '').includes('current')) lifeMult *= diseaseId === 'coronary_artery_disease' ? 1.6 : 1.3;
      if (lifestyle.physical_activity_level === 'sedentary') lifeMult *= 1.25;
      else if (['active', 'high'].includes(lifestyle.physical_activity_level)) lifeMult *= 0.85;
      if (['mediterranean', 'plant_based'].includes(lifestyle.dietary_pattern)) lifeMult *= 0.85;
    }
    lifeMult = Math.max(0.6, Math.min(3.0, lifeMult));

    let famMult = 1.0;
    const kwPoly = diseaseId === 'type_2_diabetes' ? ['diabetes', 't2d'] : ['heart', 'coronary', 'cad', 'angina'];
    for (const fh of familyHistory) {
      if (kwPoly.some((kw) => (fh.condition_name || '').toLowerCase().includes(kw))) {
        famMult *= ['parent', 'sibling', 'child'].includes(fh.relationship) ? 1.6 : 1.2;
      }
    }
    famMult = Math.max(1.0, Math.min(2.5, famMult));

    const compositeRr = Math.round(Math.max(0.4, Math.min(5.0, genMult * lifeMult * famMult)) * 100) / 100;
    const absRisk = Math.round(Math.min(85.0, baseline * compositeRr) * 10) / 10;
    const category = compositeRr >= 2.0 ? 'significantly_elevated' : (compositeRr >= 1.25 ? 'moderately_elevated' : 'average_population_risk');
    const inputsCount = [diseaseFindings.length > 0, Boolean(lifestyle), familyHistory.length > 0].filter(Boolean).length;
    const confidence = inputsCount === 3 ? 'high' : (inputsCount >= 1 ? 'moderate' : 'limited_evidence');

    return {
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${diseaseId}`,
      user_id: userId,
      file_id: fileId,
      disease_id: diseaseId,
      disease_name: meta.name,
      model_version_id: meta.model_version_id,
      risk_category: category,
      relative_risk_ratio: compositeRr,
      absolute_risk_percent: absRisk,
      population_baseline_percent: baseline,
      confidence_level: confidence,
      genetic_contribution_summary: diseaseFindings.length
        ? `Polygenic impact: ${allelesCount} validated risk allele(s) detected. Genetic multiplier: ${genMult.toFixed(2)}x.`
        : 'Genetic data not evaluated or no targeted GWAS variants found.',
      lifestyle_contribution_summary: lifestyle
        ? `Lifestyle factor multiplier: ${lifeMult.toFixed(2)}x (BMI ${lifestyle.bmi}, Activity: ${lifestyle.physical_activity_level}).`
        : 'Lifestyle questionnaire not completed (baseline defaults applied).',
      family_history_contribution_summary: famMult > 1.0
        ? `Family history multiplier: ${famMult.toFixed(2)}x based on reported relatives.`
        : 'No relevant first or second-degree family history reported.',
      contributing_factors: {
        genetic_multiplier: Math.round(genMult * 100) / 100,
        lifestyle_multiplier: Math.round(lifeMult * 100) / 100,
        family_history_multiplier: Math.round(famMult * 100) / 100,
        risk_alleles_count: allelesCount,
        model_type: meta.type,
      },
      clinical_limitations: meta.limitations,
      actionable_recommendations: [
        'Discuss these educational risk stratifications with your primary care physician.',
        'Maintain routine clinical screening and evidence-based preventive habits.',
      ],
      findings: diseaseFindings,
      created_at: now,
    };
  });
}
