from typing import Generator, Optional, Dict, Any
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker, Session
from app.core.config import settings
from app.models.db_models import Base

# Configure SQLAlchemy engine (SQLite with check_same_thread=False, or PostgreSQL/Supabase)
connect_args = {"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(settings.DATABASE_URL, connect_args=connect_args, pool_pre_ping=True)

if settings.DATABASE_URL.startswith("sqlite"):
    @event.listens_for(engine, "connect")
    def _enable_sqlite_foreign_keys(dbapi_conn, _connection_record):
        cursor = dbapi_conn.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def init_db() -> None:
    """Create database tables if they do not exist."""
    Base.metadata.create_all(bind=engine)


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency yielding a scoped SQLAlchemy session."""
    db_session = SessionLocal()
    try:
        yield db_session
    finally:
        db_session.close()


# Curated evidence-based disease information catalog
DISEASE_CATALOG: Dict[str, Dict[str, Any]] = {
    "type_2_diabetes": {
        "id": "type_2_diabetes",
        "name": "Type 2 Diabetes Mellitus",
        "category": "Cardiometabolic",
        "overview": "Type 2 Diabetes Mellitus (T2D) is a chronic metabolic disorder characterized by persistent hyperglycemia, progressive insulin resistance, and impaired pancreatic beta-cell insulin secretion.",
        "biological_basis": "Polygenic heritability (30-70%) involving pancreatic beta-cell function, insulin signaling, and adipocyte metabolism. Key validated GWAS loci include TCF7L2, KCNQ1, and PPARG.",
        "key_genes": ["TCF7L2", "PPARG", "KCNQ1", "SLC30A8", "FTO", "IRS1"],
        "symptoms": ["Increased thirst (polydipsia)", "Frequent urination (polyuria)", "Unexplained fatigue", "Blurred vision", "Slow-healing sores"],
        "risk_factors": ["Elevated BMI (>= 25 kg/m2)", "Sedentary lifestyle", "First-degree relative with T2D", "Age > 45", "High refined-carbohydrate diet"],
        "prevention_guidelines": ["Target 5-7% weight reduction if overweight", "150+ minutes of moderate aerobic activity weekly", "Mediterranean or plant-predominant dietary pattern", "7-9 hours sleep nightly"],
        "screening_recommendations": ["ADA recommends Fasting Plasma Glucose or HbA1c screening every 3 years starting at age 35, or earlier with risk factors."],
        "consultation_advice": "Consult your primary care physician for clinical HbA1c testing and an individualized surveillance plan.",
        "evidence_sources": [
            {"source": "ADA Standards of Care 2024", "url": "https://diabetesjournals.org/care"},
            {"source": "DIAMANTE Consortium T2D GWAS", "pmid": "30297969"}
        ],
        "last_reviewed_date": "2026-05-15"
    },
    "coronary_artery_disease": {
        "id": "coronary_artery_disease",
        "name": "Coronary Artery Disease (CAD)",
        "category": "Cardiovascular",
        "overview": "Coronary Artery Disease is caused by atheromatous plaque accumulation within coronary arteries, obstructing myocardial perfusion.",
        "biological_basis": "Polygenic architecture (>200 loci), lipid metabolism, and endothelial inflammation. Strongest common locus is 9p21.3 (rs10757278).",
        "key_genes": ["9p21.3 (rs10757278)", "LPA", "APOE", "LDLR", "PCSK9"],
        "symptoms": ["Chest tightness or pressure upon exertion", "Shortness of breath", "Pain radiating to jaw, neck, shoulder or left arm", "Diaphoresis and nausea"],
        "risk_factors": ["Elevated LDL-C and ApoB", "Tobacco smoking", "Hypertension", "Sedentary lifestyle", "Premature CAD family history (<55 in males, <65 in females)"],
        "prevention_guidelines": ["Tobacco cessation", "Maintain BP < 120/80 mmHg", "Cardioprotective diet rich in fiber and unsaturated fats", "Regular aerobic and resistance conditioning"],
        "screening_recommendations": ["AHA lipid panel every 4-6 years starting at age 20. Consider CAC score for intermediate-risk individuals."],
        "consultation_advice": "Schedule an evaluation with your physician or cardiologist. For acute chest pain or pressure, seek emergency medical care immediately.",
        "evidence_sources": [
            {"source": "AHA/ACC Primary Prevention Guideline", "pmid": "30879355"},
            {"source": "CARDIoGRAMplusC4D Consortium", "pmid": "23202125"}
        ],
        "last_reviewed_date": "2026-06-20"
    },
    "hereditary_breast_ovarian_cancer": {
        "id": "hereditary_breast_ovarian_cancer",
        "name": "Hereditary Breast and Ovarian Cancer Syndrome (HBOC)",
        "category": "Oncology",
        "overview": "Autosomal dominant hereditary cancer predisposition syndrome caused by loss-of-function germline mutations in BRCA1 or BRCA2 genes.",
        "biological_basis": "Defective homologous recombination repair of DNA double-strand breaks leads to genomic instability and a 45-72% lifetime breast cancer risk and 11-44% ovarian cancer risk.",
        "key_genes": ["BRCA1", "BRCA2", "PALB2", "CHEK2", "ATM"],
        "symptoms": ["Palpable breast lump", "Breast skin changes or nipple retraction", "Pelvic fullness or persistent abdominal bloating (ovarian)"],
        "risk_factors": ["Pathogenic variant in BRCA1/2", "Multiple relatives with breast cancer < age 50", "Family history of ovarian, pancreatic or prostate cancer", "Ashkenazi Jewish heritage"],
        "prevention_guidelines": ["High-risk breast surveillance (annual MRI + mammogram)", "Risk-reducing salpingo-oophorectomy after childbearing", "Risk-reducing chemoprevention"],
        "screening_recommendations": ["NCCN Guidelines: Annual breast MRI starting at age 25, annual mammogram starting at age 30 for confirmed pathogenic variant carriers."],
        "consultation_advice": "Consultation with a board-certified Genetic Counselor (CGC) is recommended prior to confirmatory diagnostic testing.",
        "evidence_sources": [
            {"source": "NCCN Genetic/Familial High-Risk: Breast & Ovarian", "url": "https://www.nccn.org"},
            {"source": "ClinVar Expert Panel", "url": "https://www.ncbi.nlm.nih.gov/clinvar"}
        ],
        "last_reviewed_date": "2026-08-10"
    },
    "familial_hypercholesterolemia": {
        "id": "familial_hypercholesterolemia",
        "name": "Familial Hypercholesterolemia (FH)",
        "category": "Cardiometabolic",
        "overview": "Inherited metabolic disorder characterized by severely elevated LDL cholesterol from birth and high risk of premature atherosclerosis.",
        "biological_basis": "Mutations in LDLR (LDL receptor), APOB, or PCSK9 causing defective clearance of LDL particles from plasma.",
        "key_genes": ["LDLR", "APOB", "PCSK9", "LDLRAP1"],
        "symptoms": ["Tendon xanthomas", "Xanthelasmas", "Arcus cornealis before age 45", "Premature angina"],
        "risk_factors": ["Pathogenic variant in LDLR/APOB/PCSK9", "Untreated LDL-C > 190 mg/dL", "Family history of early coronary heart disease"],
        "prevention_guidelines": ["Early initiation of high-intensity statin therapy +/- ezetimibe/PCSK9i", "Low saturated fat diet", "Avoidance of tobacco"],
        "screening_recommendations": ["Cascade lipid testing of first-degree relatives. Universal screening in children between ages 9-11."],
        "consultation_advice": "Consult a lipidologist or cardiologist for specialized cardiovascular risk management and family cascade testing.",
        "evidence_sources": [
            {"source": "AHA Statement on Familial Hypercholesterolemia", "pmid": "25934570"}
        ],
        "last_reviewed_date": "2026-04-12"
    },
    "lynch_syndrome_colorectal": {
        "id": "lynch_syndrome_colorectal",
        "name": "Lynch Syndrome (Hereditary Colorectal Cancer)",
        "category": "Oncology",
        "overview": "Autosomal dominant condition predisposing carriers to colorectal, endometrial, ovarian, and other gastrointestinal malignancies.",
        "biological_basis": "Germline pathogenic variants in DNA mismatch repair (MMR) genes MLH1, MSH2, MSH6, PMS2 leading to microsatellite instability (MSI-High).",
        "key_genes": ["MLH1", "MSH2", "MSH6", "PMS2", "EPCAM"],
        "symptoms": ["Persistent change in bowel habits", "Hematochezia or melena", "Unexplained iron-deficiency anemia", "Unexplained weight loss"],
        "risk_factors": ["Pathogenic mutation in MMR gene", "Fulfillment of Amsterdam II / Bethesda criteria", "Multiple early-onset GI cancers in family"],
        "prevention_guidelines": ["High-frequency colonoscopy surveillance", "Aspirin chemoprevention", "Risk-reducing gynecologic surgery post-childbearing"],
        "screening_recommendations": ["High-quality colonoscopy every 1-2 years starting at age 20-25 (MLH1/MSH2) or 30-35 (MSH6/PMS2)."],
        "consultation_advice": "Undergo pre-test genetic counseling to review clinical pedigree and arrange CLIA-certified multi-gene panel sequencing.",
        "evidence_sources": [
            {"source": "NCCN Colorectal Genetic High-Risk Guidelines", "url": "https://www.nccn.org"},
            {"source": "InSiGHT MMR Database", "pmid": "24362816"}
        ],
        "last_reviewed_date": "2026-07-04"
    },
    "venous_thromboembolism": {
        "id": "venous_thromboembolism",
        "name": "Venous Thromboembolism & Thrombophilia (VTE)",
        "category": "Cardiovascular",
        "overview": "Venous Thromboembolism encompasses deep vein thrombosis (DVT) and pulmonary embolism (PE), frequently influenced by inherited hypercoagulable variants alongside immobility, surgery, or hormone exposure.",
        "biological_basis": "Factor V Leiden (F5 rs6025) induces activated protein C resistance, while Prothrombin G20210A (F2 rs1799963) elevates plasma prothrombin levels, increasing fibrin clot stability.",
        "key_genes": ["F5", "F2", "ABO", "PROC", "PROS1", "SERPINC1"],
        "symptoms": ["Unilateral leg swelling, warmth, or calf pain", "Sudden shortness of breath", "Pleuritic chest pain", "Rapid heart rate"],
        "risk_factors": ["Factor V Leiden or Prothrombin G20210A variant", "Prolonged immobilization or long-haul travel", "Major surgery", "Estrogen-containing therapy", "Family history of DVT/PE"],
        "prevention_guidelines": ["Maintain hydration and leg mobility during long travel", "Discuss perioperative thromboprophylaxis with surgeons", "Review estrogen-therapy risks if carrying F5/F2 variants"],
        "screening_recommendations": ["Targeted thrombophilia counseling for individuals with unprovoked VTE before age 50 or strong first-degree family history."],
        "consultation_advice": "Consult a hematologist or primary physician before starting hormonal therapy or undergoing major surgery. Seek emergency care for acute calf swelling or unexplained shortness of breath.",
        "evidence_sources": [
            {"source": "ASH Clinical Practice Guidelines on VTE", "pmid": "23900608"},
            {"source": "ClinVar Thrombophilia Panel", "pmid": "28174134"}
        ],
        "last_reviewed_date": "2026-09-01"
    },
    "atrial_fibrillation": {
        "id": "atrial_fibrillation",
        "name": "Atrial Fibrillation (AFib)",
        "category": "Cardiovascular",
        "overview": "Atrial Fibrillation is the most common sustained cardiac arrhythmia, characterized by rapid, disorganized atrial electrical firing that increases risks of heart failure and thromboembolic stroke.",
        "biological_basis": "GWAS studies identify major arrhythmia susceptibility loci near PITX2 (4q25), ZFHX3 (16q22), and ion-channel gene KCNN3 (1q21) governing atrial action potentials.",
        "key_genes": ["PITX2 (4q25)", "ZFHX3", "KCNN3", "TTN", "SCN5A"],
        "symptoms": ["Irregular or racing palpitations", "Exertional fatigue or reduced exercise tolerance", "Lightheadedness", "Shortness of breath"],
        "risk_factors": ["4q25 / PITX2 risk alleles", "Hypertension", "Obstructive sleep apnea", "Excess alcohol intake", "Structural heart disease"],
        "prevention_guidelines": ["Maintain blood pressure < 120/80 mmHg", "Screen and treat sleep apnea", "Moderate or avoid alcohol intake", "Regular moderate aerobic exercise"],
        "screening_recommendations": ["AHA/ACC recommends opportunistic pulse check or ECG rhythm evaluation during routine adult clinical visits, especially age >= 65 or with symptoms."],
        "consultation_advice": "Discuss palpitations or wearable irregular-rhythm alerts with a cardiologist for 12-lead ECG confirmation.",
        "evidence_sources": [
            {"source": "AFGen Consortium Meta-Analysis", "pmid": "22690879"}
        ],
        "last_reviewed_date": "2026-09-05"
    },
    "hereditary_hemochromatosis": {
        "id": "hereditary_hemochromatosis",
        "name": "Hereditary Hemochromatosis (HFE)",
        "category": "Cardiometabolic",
        "overview": "An autosomal recessive disorder of systemic iron regulation leading to excessive dietary iron absorption and progressive iron deposition in the liver, pancreas, heart, and joints.",
        "biological_basis": "Loss-of-function variants in HFE (chiefly p.Cys282Tyr / C282Y and p.His63Asp / H63D) blunt hepatic hepcidin signaling, preventing normal suppression of intestinal ferroportin.",
        "key_genes": ["HFE", "HJV", "HAMP", "TFR2", "SLC40A1"],
        "symptoms": ["Chronic fatigue", "Metacarpophalangeal joint pain", "Elevated liver enzymes", "Bronze skin hyperpigmentation", "Secondary diabetes"],
        "risk_factors": ["Homozygous HFE C282Y or compound C282Y/H63D genotype", "First-degree relative with hemochromatosis", "Excess alcohol or supplemental iron"],
        "prevention_guidelines": ["Avoid unnecessary iron or vitamin C supplements", "Limit alcohol to protect hepatic function", "Therapeutic phlebotomy if iron overload is confirmed clinically"],
        "screening_recommendations": ["AASLD recommends fasting transferrin saturation and serum ferritin screening for adults with HFE risk genotypes or affected first-degree relatives."],
        "consultation_advice": "Share results with your physician to order a simple fasting iron panel (serum ferritin and transferrin saturation) before making dietary or phlebotomy decisions.",
        "evidence_sources": [
            {"source": "AASLD Practice Guidance on Hemochromatosis", "pmid": "11812557"},
            {"source": "ClinVar HFE Expert Review", "pmid": "37176017"}
        ],
        "last_reviewed_date": "2026-09-10"
    },
    "age_related_macular_degeneration": {
        "id": "age_related_macular_degeneration",
        "name": "Age-Related Macular Degeneration (AMD)",
        "category": "Ophthalmology",
        "overview": "A progressive degenerative disorder of the central retina (macula) that is a leading cause of central vision impairment in adults over age 55.",
        "biological_basis": "Driven strongly by alternative complement pathway dysregulation (CFH Y402H, C3 R102G) and the 10q26 ARMS2/HTRA1 locus, amplified markedly by tobacco smoke oxidative stress.",
        "key_genes": ["CFH", "ARMS2", "C3", "CFB", "HTRA1"],
        "symptoms": ["Distorted straight lines (metamorphopsia)", "Blurred central reading vision", "Dark central scotoma", "Difficulty adapting to dim lighting"],
        "risk_factors": ["CFH and ARMS2 risk alleles", "Tobacco smoking (doubles/triples AMD progression)", "Age > 55", "Low dietary carotenoid intake"],
        "prevention_guidelines": ["Complete tobacco smoking cessation", "Leafy green diet rich in lutein and zeaxanthin", "UV-blocking eyewear", "AREDS2 supplementation only when advised by an ophthalmologist"],
        "screening_recommendations": ["AAO recommends comprehensive dilated eye exams every 1-2 years starting at age 55, or sooner with family history or visual distortion."],
        "consultation_advice": "Schedule a baseline dilated retinal examination with an optometrist or ophthalmologist, especially if you smoke or notice wavy lines on an Amsler grid.",
        "evidence_sources": [
            {"source": "Klein et al. CFH Discovery", "pmid": "16360656"},
            {"source": "Yates et al. ARMS2 & C3 AMD GWAS", "pmid": "17569110"}
        ],
        "last_reviewed_date": "2026-09-12"
    },
    "alpha_1_antitrypsin_deficiency": {
        "id": "alpha_1_antitrypsin_deficiency",
        "name": "Alpha-1 Antitrypsin Deficiency (AATD)",
        "category": "Pulmonary",
        "overview": "An inherited serpinopathy caused by misfolding mutations in SERPINA1, reducing protective neutrophil elastase inhibition in the lungs and promoting early emphysema and hepatic injury.",
        "biological_basis": "The Pi*Z (rs28929474) and Pi*S (rs17580) alleles alter alpha-1 antitrypsin folding, trapping polymers in hepatocytes and leaving pulmonary alveoli vulnerable to elastase damage.",
        "key_genes": ["SERPINA1"],
        "symptoms": ["Early-onset shortness of breath", "Chronic cough or wheezing", "Unexplained elevated liver transaminases", "Panniculitis (rare)"],
        "risk_factors": ["Homozygous Pi*ZZ or compound Pi*SZ SERPINA1 genotypes", "Tobacco smoke or occupational dust exposure", "Family history of early-onset COPD/emphysema"],
        "prevention_guidelines": ["Strict avoidance of active and passive tobacco smoke", "Avoid occupational airway irritants", "Annual influenza and pneumococcal vaccinations"],
        "screening_recommendations": ["ATS/ERS guidelines recommend serum alpha-1 antitrypsin level testing and confirmatory phenotyping for all adults with early-onset COPD or unexplained liver disease."],
        "consultation_advice": "Consult a pulmonologist or hepatologist for serum alpha-1 antitrypsin quantification and lung function spirometry.",
        "evidence_sources": [
            {"source": "ATS/ERS Statement on AATD", "pmid": "23696881"},
            {"source": "SERPINA1 Population Genomics Cohort", "pmid": "37651347"}
        ],
        "last_reviewed_date": "2026-09-15"
    }
}

# Optional Supabase Cloud Client (when valid URL + key are configured)
supabase_client = None
if (
    settings.SUPABASE_URL
    and "your-project-id" not in settings.SUPABASE_URL
    and (settings.SUPABASE_SERVICE_ROLE_KEY or settings.SUPABASE_KEY)
):
    try:
        from supabase import create_client, Client
        clean_url = settings.SUPABASE_URL.rstrip("/").removesuffix("/rest/v1")
        key = settings.SUPABASE_SERVICE_ROLE_KEY or settings.SUPABASE_KEY
        if "your-supabase" not in key:
            supabase_client: Optional[Client] = create_client(clean_url, key)
    except Exception:
        supabase_client = None

# Ensure tables exist at startup
init_db()
