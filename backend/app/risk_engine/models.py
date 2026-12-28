"""
Disease Risk Models Definition and Provenance.
Each model is strictly versioned with documented target populations and clinical assumptions.
"""

from typing import Dict, Any

MODEL_REGISTRY: Dict[str, Dict[str, Any]] = {
    "type_2_diabetes": {
        "model_version_id": "T2D_COMPOSITE_v1.0",
        "disease_id": "type_2_diabetes",
        "name": "Type 2 Diabetes Risk Model",
        "version": "1.0",
        "baseline_lifetime_risk_pct": 10.5,
        "type": "polygenic_lifestyle_composite",
        "target_population": "Adults aged 18-80 of mixed ancestries (predominantly European/East Asian calibration).",
        "limitations": "Does not diagnose diabetes; not calibrated for rare monogenic forms (MODY 1-14) or Type 1 autoimmune diabetes. Incomplete lifestyle inputs decrease model confidence."
    },
    "coronary_artery_disease": {
        "model_version_id": "CAD_COMPOSITE_v1.0",
        "disease_id": "coronary_artery_disease",
        "name": "CAD Composite Prediction Model",
        "version": "1.0",
        "baseline_lifetime_risk_pct": 12.0,
        "type": "polygenic_lifestyle_composite",
        "target_population": "Adults aged 20-79 with no prior personal history of myocardial infarction.",
        "limitations": "Educational risk stratification only. Does not substitute for clinical Framingham or ACC/AHA ASCVD Risk Estimator Plus which incorporate direct laboratory serum lipids and measured brachial artery blood pressure."
    },
    "hereditary_breast_ovarian_cancer": {
        "model_version_id": "HBOC_BRCA_v1.0",
        "disease_id": "hereditary_breast_ovarian_cancer",
        "name": "HBOC Monogenic Variant Screen",
        "version": "1.0",
        "baseline_lifetime_risk_pct": 12.5, # General population female breast cancer lifetime risk
        "type": "pathogenic_variant_screening",
        "target_population": "Adult individuals seeking insight into hereditary cancer risk.",
        "limitations": "Screens for known ClinVar Pathogenic/Likely Pathogenic single nucleotide variants and small indels. Cannot evaluate large genomic rearrangements or structural deletions without dedicated copy number variation (CNV) assays."
    },
    "familial_hypercholesterolemia": {
        "model_version_id": "FH_LDLR_v1.0",
        "disease_id": "familial_hypercholesterolemia",
        "name": "Familial Hypercholesterolemia Screen",
        "version": "1.0",
        "baseline_lifetime_risk_pct": 0.4, # General population FH prevalence ~1 in 250
        "type": "pathogenic_variant_screening",
        "target_population": "Adults and adolescents with suspected severe hypercholesterolemia.",
        "limitations": "Absence of a detected pathogenic variant does not rule out polygenic high LDL-C or variants in unsequenced promoter/intronic regions."
    },
    "lynch_syndrome_colorectal": {
        "model_version_id": "LYNCH_v1.0",
        "disease_id": "lynch_syndrome_colorectal",
        "name": "Lynch Syndrome DNA Mismatch Repair Screen",
        "version": "1.0",
        "baseline_lifetime_risk_pct": 4.2, # General population colorectal cancer lifetime risk
        "type": "pathogenic_variant_screening",
        "target_population": "Adults with family history of gastrointestinal or endometrial cancers.",
        "limitations": "Detects point mutations in MLH1, MSH2, MSH6, and PMS2. Does not detect EPCAM 3' deletions unless structural variant calls exist. Clinical diagnosis requires CLIA confirmatory genetic testing."
    },
    "venous_thromboembolism": {
        "model_version_id": "VTE_SCREEN_v1.0",
        "disease_id": "venous_thromboembolism",
        "name": "Venous Thromboembolism & Thrombophilia Screen",
        "version": "1.0",
        "baseline_lifetime_risk_pct": 4.5,
        "type": "pathogenic_variant_screening",
        "target_population": "Adults evaluating inherited deep vein thrombosis (DVT) and pulmonary embolism predisposition.",
        "limitations": "Screens Factor V Leiden (F5), Prothrombin G20210A (F2), and ABO blood group determinants. Does not evaluate Protein C, Protein S, or Antithrombin III activity levels."
    },
    "atrial_fibrillation": {
        "model_version_id": "AFIB_COMPOSITE_v1.0",
        "disease_id": "atrial_fibrillation",
        "name": "Atrial Fibrillation Polygenic Risk Model",
        "version": "1.0",
        "baseline_lifetime_risk_pct": 8.5,
        "type": "polygenic_lifestyle_composite",
        "target_population": "Adults aged 25-80 assessing multifactorial atrial arrhythmia predisposition.",
        "limitations": "Educational polygenic and lifestyle estimate only; does not replace clinical 12-lead ECG, Holter rhythm monitoring, or CHA2DS2-VASc stroke stratification."
    },
    "hereditary_hemochromatosis": {
        "model_version_id": "HFE_IRON_v1.0",
        "disease_id": "hereditary_hemochromatosis",
        "name": "Hereditary Hemochromatosis (HFE) Screen",
        "version": "1.0",
        "baseline_lifetime_risk_pct": 0.5,
        "type": "pathogenic_variant_screening",
        "target_population": "Adults screening for HFE C282Y and H63D iron-overload predisposition.",
        "limitations": "Clinical diagnosis and phenotypic expression require fasting transferrin saturation and serum ferritin laboratory testing; penetrance varies significantly by sex and age."
    },
    "age_related_macular_degeneration": {
        "model_version_id": "AMD_COMPOSITE_v1.0",
        "disease_id": "age_related_macular_degeneration",
        "name": "Age-Related Macular Degeneration (AMD) Model",
        "version": "1.0",
        "baseline_lifetime_risk_pct": 8.0,
        "type": "polygenic_lifestyle_composite",
        "target_population": "Adults evaluating complement and 10q26 retinal susceptibility alongside smoking history.",
        "limitations": "Does not substitute for dilated retinal examination, optical coherence tomography (OCT), or ophthalmologic evaluation."
    },
    "alpha_1_antitrypsin_deficiency": {
        "model_version_id": "AATD_SERPINA1_v1.0",
        "disease_id": "alpha_1_antitrypsin_deficiency",
        "name": "Alpha-1 Antitrypsin Deficiency (SERPINA1) Screen",
        "version": "1.0",
        "baseline_lifetime_risk_pct": 0.4,
        "type": "pathogenic_variant_screening",
        "target_population": "Adults evaluating SERPINA1 Pi*Z and Pi*S deficiency alleles for pulmonary and hepatic risk.",
        "limitations": "Screens common Pi*Z and Pi*S alleles; rare null SERPINA1 variants require serum AAT quantification and isoelectric focusing phenotyping."
    }
}
