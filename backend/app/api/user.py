import os
import shutil
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, status, Depends
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.database import get_db
from app.core.security import get_current_user_id
from app.models.db_models import (
    UserAccount, Profile, LifestyleAssessment, FamilyHistory,
    GeneticFileMetadata, RiskAssessment, ConsentRecord
)
from app.schemas.user import ConsentRequest, ConsentResponse

router = APIRouter(prefix="/user", tags=["User Privacy & Account Management"])


@router.post("/consent", response_model=ConsentResponse)
async def record_user_consent(
    payload: ConsentRequest,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    consent_record = ConsentRecord(
        id=str(uuid.uuid4()),
        user_id=user_id,
        consent_type=payload.consent_type,
        granted=payload.granted,
        policy_version=payload.policy_version,
        granted_at=datetime.now(timezone.utc),
    )
    db.add(consent_record)
    db.commit()
    db.refresh(consent_record)
    return consent_record


@router.get("/export")
async def export_all_user_data(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """
    Full personal data export satisfying GDPR Right to Data Portability.
    Excludes server secrets, storage paths, and password hashes.
    """
    profile = db.query(Profile).filter(Profile.id == user_id).first()
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    lifestyle = db.query(LifestyleAssessment).filter(LifestyleAssessment.user_id == user_id).all()
    family = db.query(FamilyHistory).filter(FamilyHistory.user_id == user_id).all()
    files = db.query(GeneticFileMetadata).filter(GeneticFileMetadata.user_id == user_id).all()
    assessments = db.query(RiskAssessment).filter(RiskAssessment.user_id == user_id).all()
    consents = db.query(ConsentRecord).filter(ConsentRecord.user_id == user_id).all()

    return {
        "export_metadata": {
            "platform": "GeneRisk Platform",
            "exported_at": datetime.now(timezone.utc).isoformat(),
            "user_id": user_id,
        },
        "profile": {
            "id": profile.id,
            "email": profile.email,
            "full_name": profile.full_name,
            "display_name": profile.display_name,
            "biological_sex": profile.biological_sex,
            "ethnicity": profile.ethnicity,
            "created_at": profile.created_at.isoformat(),
        },
        "lifestyle_history": [
            {
                "id": l.id,
                "smoking_status": l.smoking_status,
                "alcohol_intake": l.alcohol_intake,
                "physical_activity_level": l.physical_activity_level,
                "sleep_hours_avg": l.sleep_hours_avg,
                "dietary_pattern": l.dietary_pattern,
                "bmi": l.bmi,
                "created_at": l.created_at.isoformat(),
            }
            for l in lifestyle
        ],
        "family_history": [
            {
                "id": f.id,
                "condition_name": f.condition_name,
                "relationship": f.relationship_type,
                "age_of_onset": f.age_of_onset,
                "is_maternal": f.is_maternal,
                "created_at": f.created_at.isoformat(),
            }
            for f in family
        ],
        "uploaded_genetic_files": [
            {
                "id": gf.id,
                "filename": gf.filename,
                "file_size_bytes": gf.file_size_bytes,
                "genome_assembly": gf.genome_assembly,
                "total_variants_detected": gf.total_variants_detected,
                "created_at": gf.created_at.isoformat(),
            }
            for gf in files
        ],
        "risk_assessments": [
            {
                "id": a.id,
                "disease_id": a.disease_id,
                "disease_name": a.disease_name,
                "model_version_id": a.model_version_id,
                "risk_category": a.risk_category,
                "relative_risk_ratio": a.relative_risk_ratio,
                "absolute_risk_percent": a.absolute_risk_percent,
                "confidence_level": a.confidence_level,
                "created_at": a.created_at.isoformat(),
            }
            for a in assessments
        ],
        "consent_audit_trail": [
            {
                "id": c.id,
                "consent_type": c.consent_type,
                "granted": c.granted,
                "policy_version": c.policy_version,
                "granted_at": c.granted_at.isoformat(),
            }
            for c in consents
        ],
    }


@router.delete("/account", status_code=status.HTTP_200_OK)
async def delete_account_and_data(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """
    Permanent account purge satisfying GDPR Right to Erasure.
    Deletes uploaded VCFs from disk and cascades database erasure.
    """
    user_files = db.query(GeneticFileMetadata).filter(GeneticFileMetadata.user_id == user_id).all()
    for gf in user_files:
        if gf.storage_path and os.path.exists(gf.storage_path):
            try:
                os.remove(gf.storage_path)
            except OSError:
                pass

    user_upload_dir = os.path.join(settings.UPLOAD_DIR, user_id)
    if os.path.isdir(user_upload_dir):
        shutil.rmtree(user_upload_dir, ignore_errors=True)

    account = db.query(UserAccount).filter(UserAccount.id == user_id).first()
    if account:
        db.delete(account)
        db.commit()

    return {
        "status": "success",
        "message": "Account, personal genetic data, and associated medical records have been permanently erased.",
    }
