from typing import Optional, Literal
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class FamilyHistoryCreate(BaseModel):
    condition_name: str = Field(..., min_length=2, max_length=255)
    relationship: Literal[
        "parent", "sibling", "child", "maternal_grandparent",
        "paternal_grandparent", "aunt_uncle", "other"
    ]
    age_of_onset: Optional[int] = Field(None, ge=0, le=120)
    is_maternal: Optional[bool] = None
    notes: Optional[str] = Field(None, max_length=1000)


class FamilyHistoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    condition_name: str
    relationship: str
    age_of_onset: Optional[int] = None
    is_maternal: Optional[bool] = None
    notes: Optional[str] = None
    created_at: datetime
