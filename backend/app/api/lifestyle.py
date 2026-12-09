import uuid
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, status, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user_id
from app.models.db_models import LifestyleAssessment
from app.schemas.lifestyle import LifestyleAssessmentCreate, LifestyleAssessmentResponse

router = APIRouter(prefix="/lifestyle", tags=["Lifestyle Questionnaire"])


@router.get("", response_model=Optional[LifestyleAssessmentResponse])
async def get_latest_lifestyle(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    return (
        db.query(LifestyleAssessment)
        .filter(LifestyleAssessment.user_id == user_id)
        .order_by(LifestyleAssessment.created_at.desc())
        .first()
    )


@router.post("", response_model=LifestyleAssessmentResponse, status_code=status.HTTP_201_CREATED)
async def submit_lifestyle(
    payload: LifestyleAssessmentCreate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    record = LifestyleAssessment(
        id=str(uuid.uuid4()),
        user_id=user_id,
        smoking_status=payload.smoking_status,
        alcohol_intake=payload.alcohol_intake,
        physical_activity_level=payload.physical_activity_level,
        sleep_hours_avg=payload.sleep_hours_avg,
        dietary_pattern=payload.dietary_pattern,
        bmi=payload.bmi,
        blood_pressure_systolic=payload.blood_pressure_systolic,
        blood_pressure_diastolic=payload.blood_pressure_diastolic,
        fasting_glucose_mg_dl=payload.fasting_glucose_mg_dl,
        notes=payload.notes,
        created_at=datetime.now(timezone.utc),
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record
