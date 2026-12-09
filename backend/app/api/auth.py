import hashlib
import secrets
import uuid
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, HTTPException, status, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import (
    hash_password, verify_password, create_access_token, get_current_user_id
)
from app.models.db_models import UserAccount, Profile, ConsentRecord, PasswordResetToken
from app.schemas.user import (
    UserRegister, UserLogin, UserProfileResponse, TokenResponse,
    PasswordResetRequest, PasswordResetConfirm
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(user_in: UserRegister, db: Session = Depends(get_db)):
    email_clean = user_in.email.lower().strip()

    existing = db.query(UserAccount).filter(UserAccount.email == email_clean).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists"
        )

    user_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc)

    account = UserAccount(
        id=user_id,
        email=email_clean,
        hashed_password=hash_password(user_in.password),
        is_active=True,
        created_at=now,
    )
    profile = Profile(
        id=user_id,
        email=email_clean,
        full_name=user_in.full_name or "",
        display_name=user_in.display_name or email_clean.split("@")[0],
        created_at=now,
        updated_at=now,
    )
    consent = ConsentRecord(
        id=str(uuid.uuid4()),
        user_id=user_id,
        consent_type="genetic_data_processing",
        granted=bool(user_in.consent_given),
        policy_version="v1.0",
        granted_at=now,
    )

    db.add(account)
    db.add(profile)
    db.add(consent)
    db.commit()
    db.refresh(profile)

    token = create_access_token(data={"sub": user_id, "email": email_clean})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": profile,
    }


@router.post("/login", response_model=TokenResponse)
async def login(credentials: UserLogin, db: Session = Depends(get_db)):
    email_clean = credentials.email.lower().strip()
    account = db.query(UserAccount).filter(UserAccount.email == email_clean).first()

    if not account or not account.is_active or not verify_password(credentials.password, account.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    profile = db.query(Profile).filter(Profile.id == account.id).first()
    if not profile:
        now = datetime.now(timezone.utc)
        profile = Profile(
            id=account.id,
            email=email_clean,
            full_name="",
            display_name=email_clean.split("@")[0],
            created_at=now,
            updated_at=now,
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)

    token = create_access_token(data={"sub": account.id, "email": email_clean})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": profile,
    }


@router.get("/me", response_model=UserProfileResponse)
async def get_me(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    profile = db.query(Profile).filter(Profile.id == user_id).first()
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User profile not found")
    return profile


@router.post("/password-reset-request")
async def request_password_reset(payload: PasswordResetRequest, db: Session = Depends(get_db)):
    email_clean = payload.email.lower().strip()
    account = db.query(UserAccount).filter(UserAccount.email == email_clean).first()

    if account:
        raw_token = secrets.token_urlsafe(24)
        token_hash = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
        reset_entry = PasswordResetToken(
            id=str(uuid.uuid4()),
            email=email_clean,
            token_hash=token_hash,
            expires_at=datetime.now(timezone.utc) + timedelta(minutes=30),
            used=False,
        )
        db.add(reset_entry)
        db.commit()

    # Never leak user existence or raw reset tokens in API response
    return {
        "message": "If this email is registered in our system, password reset instructions have been sent."
    }


@router.post("/password-reset-confirm")
async def confirm_password_reset(payload: PasswordResetConfirm, db: Session = Depends(get_db)):
    email_clean = payload.email.lower().strip()
    token_hash = hashlib.sha256(payload.token.encode("utf-8")).hexdigest()
    now = datetime.now(timezone.utc)

    reset_entry = (
        db.query(PasswordResetToken)
        .filter(
            PasswordResetToken.email == email_clean,
            PasswordResetToken.token_hash == token_hash,
            PasswordResetToken.used.is_(False),
        )
        .order_by(PasswordResetToken.created_at.desc())
        .first()
    )

    if not reset_entry or reset_entry.expires_at.replace(tzinfo=timezone.utc) < now:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or expired reset token")

    account = db.query(UserAccount).filter(UserAccount.email == email_clean).first()
    if not account:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid reset request")

    account.hashed_password = hash_password(payload.new_password)
    reset_entry.used = True
    db.commit()
    return {"message": "Password reset successful. You may now log in with your new credentials."}


@router.post("/logout")
async def logout(user_id: str = Depends(get_current_user_id)):
    return {"message": "Logged out successfully"}
