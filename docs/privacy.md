# GeneRisk – Privacy, Governance & Compliance Architecture

Genomic and family health information represents the most sensitive category of personal data. GeneRisk implements privacy-by-design principles aligning with GDPR (Regulation (EU) 2016/679) and HIPAA data security guidelines.

---

## 1. Core Privacy Tenets

1. **Explicit, Granular Consent**:
   - Before genetic data parsing or storage, users must explicitly grant consent.
   - Every consent action records a timestamp, policy version, and consent type (`genetic_data_processing`, `terms_and_privacy`) in the `consent_records` audit table.
2. **Data Minimization (Art. 5(1)(c) GDPR)**:
   - GeneRisk collects only variants relevant to validated clinical associations in our curated database. Unannotated background genomic variants are aggregated as statistical counts rather than stored as permanent health records.
3. **No Commercial Brokers or Advertising Networks**:
   - Genetic information, lifestyle responses, and pedigree connections are never licensed or sold to life insurers, employers, or third-party behavioral advertising networks.
4. **Local Annotation Matching**:
   - Coordinates are cross-referenced directly against local ClinVar and GWAS Catalog tables in the backend service, preventing leakage of unencrypted patient DNA sequences to third-party APIs.
5. **Right to Data Portability (Art. 20 GDPR)**:
   - Users can download a full, machine-readable JSON archive containing their profile, questionnaire answers, family pedigree, file metadata, and risk reports via `/api/user/export` or the Privacy Management page.
6. **Right to Erasure / "To Be Forgotten" (Art. 17 GDPR)**:
   - Invoking `/api/user/account` executes a complete cascade purge:
     - Physical VCF files on disk and private cloud object storage are unlinked and permanently deleted.
     - Database rows across `profiles`, `lifestyle_assessments`, `family_history`, `genetic_file_metadata`, `risk_assessments`, and `consent_records` are permanently erased.

---

## 2. Clinical Non-Diagnostic Boundary

- **Educational Context**: GeneRisk is explicitly formulated as an educational risk-stratification platform, not an in-vitro diagnostic (IVD) device.
- **Diagnostic Confirmation**: Any identification of a high-impact pathogenic variant (e.g. *BRCA1* or *LDLR*) directs the patient to seek confirmatory genetic testing through a CLIA/CAP-certified clinical diagnostic laboratory and a board-certified Genetic Counselor (CGC).
- **Prognostic Disclaimers**: Risk percentages represent statistical population susceptibility, not absolute clinical inevitability.

---

## 3. Reference Data Attribution

- **ClinVar**: Public archive of interpretations of clinically relevant variants maintained by the National Center for Biotechnology Information (NCBI / NIH).
- **GWAS Catalog**: The NHGRI-EBI Catalog of published genome-wide association studies.
- **Guideline Sources**: American Diabetes Association (ADA) Standards of Care, American Heart Association (AHA) Primary Prevention Guidelines, and National Comprehensive Cancer Network (NCCN) Genetic/Familial High-Risk Assessment Guidelines.
