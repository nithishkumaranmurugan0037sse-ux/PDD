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
