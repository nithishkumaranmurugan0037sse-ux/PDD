import uuid
from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, HTTPException, status, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user_id
from app.models.db_models import FamilyHistory
from app.schemas.family_history import FamilyHistoryCreate, FamilyHistoryResponse

router = APIRouter(prefix="/family-history", tags=["Family Medical History"])


@router.get("", response_model=List[FamilyHistoryResponse])
async def list_family_history(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    return (
        db.query(FamilyHistory)
        .filter(FamilyHistory.user_id == user_id)
        .order_by(FamilyHistory.created_at.desc())
        .all()
    )


@router.post("", response_model=FamilyHistoryResponse, status_code=status.HTTP_201_CREATED)
async def add_family_relative(
    payload: FamilyHistoryCreate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    record = FamilyHistory(
        id=str(uuid.uuid4()),
        user_id=user_id,
        condition_name=payload.condition_name.strip(),
        relationship_type=payload.relationship,
        age_of_onset=payload.age_of_onset,
        is_maternal=payload.is_maternal,
        notes=payload.notes,
        created_at=datetime.now(timezone.utc),
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.delete("/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_family_relative(
    record_id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    record = (
        db.query(FamilyHistory)
        .filter(FamilyHistory.id == record_id, FamilyHistory.user_id == user_id)
        .first()
    )
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Record not found")

    db.delete(record)
    db.commit()
    return None
