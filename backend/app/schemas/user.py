from typing import Optional, Literal
from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128, description="Password must be at least 8 characters")
    full_name: Optional[str] = Field(None, max_length=255)
    display_name: Optional[str] = Field(None, max_length=120)
    consent_given: bool = Field(True, description="User consent for educational genetic data processing")


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class PasswordResetRequest(BaseModel):
    email: EmailStr


class PasswordResetConfirm(BaseModel):
    email: EmailStr
    token: str = Field(..., min_length=4, max_length=128)
    new_password: str = Field(..., min_length=8, max_length=128)


class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(None, max_length=255)
    display_name: Optional[str] = Field(None, max_length=120)
    date_of_birth: Optional[date] = None
    biological_sex: Optional[Literal["male", "female", "other", "prefer_not_to_say"]] = None
    ethnicity: Optional[str] = Field(None, max_length=120)
    phone: Optional[str] = Field(None, max_length=64)


class UserProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: EmailStr
    full_name: Optional[str] = None
    display_name: Optional[str] = None
    date_of_birth: Optional[date] = None
    biological_sex: Optional[str] = None
    ethnicity: Optional[str] = None
    phone: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserProfileResponse


class ConsentRequest(BaseModel):
    consent_type: Literal["genetic_data_processing", "terms_and_privacy", "data_retention_agreement"] = "genetic_data_processing"
    granted: bool = True
    policy_version: str = Field("v1.0", max_length=32)


class ConsentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    consent_type: str
    granted: bool
    policy_version: str
    granted_at: datetime
