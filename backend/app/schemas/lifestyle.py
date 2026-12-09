from typing import Optional, Literal
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class LifestyleAssessmentCreate(BaseModel):
    smoking_status: Literal["never", "former", "current_light", "current_heavy"]
    alcohol_intake: Literal["none", "moderate", "heavy"]
    physical_activity_level: Literal["sedentary", "moderate", "active", "high"]
    sleep_hours_avg: float = Field(..., ge=2.0, le=18.0)
    dietary_pattern: Literal["standard_western", "mediterranean", "plant_based", "balanced", "high_fat_low_carb"]
    bmi: float = Field(..., ge=10.0, le=80.0)
    blood_pressure_systolic: Optional[int] = Field(None, ge=60, le=250)
    blood_pressure_diastolic: Optional[int] = Field(None, ge=40, le=150)
    fasting_glucose_mg_dl: Optional[float] = Field(None, ge=40.0, le=400.0)
    notes: Optional[str] = Field(None, max_length=1000)


class LifestyleAssessmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    smoking_status: str
    alcohol_intake: str
    physical_activity_level: str
    sleep_hours_avg: float
    dietary_pattern: str
    bmi: float
    blood_pressure_systolic: Optional[int] = None
    blood_pressure_diastolic: Optional[int] = None
    fasting_glucose_mg_dl: Optional[float] = None
    notes: Optional[str] = None
    created_at: datetime
