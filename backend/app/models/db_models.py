import uuid
from datetime import datetime, timezone
from sqlalchemy import (
    Column, String, Text, Integer, Float, Boolean, Date, DateTime,
    ForeignKey, JSON
)
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()


def utcnow():
    return datetime.now(timezone.utc)


class UserAccount(Base):
    __tablename__ = "user_accounts"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    profile = relationship("Profile", back_populates="account", uselist=False, cascade="all, delete-orphan")


class Profile(Base):
    __tablename__ = "profiles"

    id = Column(String(36), ForeignKey("user_accounts.id", ondelete="CASCADE"), primary_key=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    full_name = Column(String(255), nullable=True)
    display_name = Column(String(255), nullable=True)
    date_of_birth = Column(Date, nullable=True)
    biological_sex = Column(String(32), nullable=True)
    ethnicity = Column(String(120), nullable=True)
    phone = Column(String(64), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    account = relationship("UserAccount", back_populates="profile")
    lifestyles = relationship("LifestyleAssessment", back_populates="profile", cascade="all, delete-orphan")
    family_records = relationship("FamilyHistory", back_populates="profile", cascade="all, delete-orphan")
    genetic_files = relationship("GeneticFileMetadata", back_populates="profile", cascade="all, delete-orphan")
    assessments = relationship("RiskAssessment", back_populates="profile", cascade="all, delete-orphan")
    consents = relationship("ConsentRecord", back_populates="profile", cascade="all, delete-orphan")


class LifestyleAssessment(Base):
    __tablename__ = "lifestyle_assessments"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    smoking_status = Column(String(32), nullable=False)
    alcohol_intake = Column(String(32), nullable=False)
    physical_activity_level = Column(String(32), nullable=False)
    sleep_hours_avg = Column(Float, nullable=False)
    dietary_pattern = Column(String(64), nullable=False)
    bmi = Column(Float, nullable=False)
    blood_pressure_systolic = Column(Integer, nullable=True)
    blood_pressure_diastolic = Column(Integer, nullable=True)
    fasting_glucose_mg_dl = Column(Float, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    profile = relationship("Profile", back_populates="lifestyles")


class FamilyHistory(Base):
    __tablename__ = "family_history"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    condition_name = Column(String(255), nullable=False)
    relationship_type = Column("relationship", String(64), nullable=False)
    age_of_onset = Column(Integer, nullable=True)
    is_maternal = Column(Boolean, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    profile = relationship("Profile", back_populates="family_records")

    @property
    def relationship(self) -> str:
        return self.relationship_type


class GeneticFileMetadata(Base):
    __tablename__ = "genetic_file_metadata"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    filename = Column(String(255), nullable=False)
    file_size_bytes = Column(Integer, nullable=False)
    genome_assembly = Column(String(16), nullable=False)
    storage_path = Column(String(512), nullable=False)
    file_checksum = Column(String(128), nullable=True)
    status = Column(String(32), default="completed", nullable=False)
    error_message = Column(Text, nullable=True)
    total_variants_detected = Column(Integer, default=0, nullable=False)
    annotated_variants_count = Column(Integer, default=0, nullable=False)
    parse_summary = Column(JSON, nullable=True)
    cached_findings = Column(JSON, nullable=True)
    processing_started_at = Column(DateTime(timezone=True), nullable=True)
    processing_completed_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    profile = relationship("Profile", back_populates="genetic_files")


class RiskAssessment(Base):
    __tablename__ = "risk_assessments"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    file_id = Column(String(36), ForeignKey("genetic_file_metadata.id", ondelete="SET NULL"), nullable=True)
    disease_id = Column(String(128), nullable=False, index=True)
    disease_name = Column(String(255), nullable=False)
    model_version_id = Column(String(64), nullable=False)
    risk_category = Column(String(64), nullable=False)
    relative_risk_ratio = Column(Float, nullable=True)
    absolute_risk_percent = Column(Float, nullable=True)
    population_baseline_percent = Column(Float, nullable=True)
    confidence_level = Column(String(32), nullable=False)
    genetic_contribution_summary = Column(Text, nullable=False)
    lifestyle_contribution_summary = Column(Text, nullable=False)
    family_history_contribution_summary = Column(Text, nullable=False)
    contributing_factors = Column(JSON, nullable=False, default=dict)
    clinical_limitations = Column(Text, nullable=False)
    actionable_recommendations = Column(JSON, nullable=False, default=list)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    profile = relationship("Profile", back_populates="assessments")
    findings = relationship("RiskAssessmentFinding", back_populates="assessment", cascade="all, delete-orphan")


class RiskAssessmentFinding(Base):
    __tablename__ = "risk_assessment_findings"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    assessment_id = Column(String(36), ForeignKey("risk_assessments.id", ondelete="CASCADE"), nullable=False, index=True)
    variant_id = Column(String(128), nullable=False)
    gene_symbol = Column(String(64), nullable=False)
    chromosome = Column(String(32), nullable=False)
    position = Column(Integer, nullable=False)
    reference_allele = Column(String(64), nullable=False)
    alternate_allele = Column(String(64), nullable=False)
    user_genotype = Column(String(64), nullable=False)
    clinical_significance = Column(String(64), nullable=False)
    source_database = Column(String(64), nullable=False)
    odds_ratio = Column(Float, nullable=True)
    effect_description = Column(Text, nullable=False)
    pubmed_citation = Column(String(64), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    assessment = relationship("RiskAssessment", back_populates="findings")


class ConsentRecord(Base):
    __tablename__ = "consent_records"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    consent_type = Column(String(64), nullable=False)
    granted = Column(Boolean, default=True, nullable=False)
    policy_version = Column(String(32), default="v1.0", nullable=False)
    granted_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    profile = relationship("Profile", back_populates="consents")


class PasswordResetToken(Base):
    __tablename__ = "password_reset_tokens"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String(255), nullable=False, index=True)
    token_hash = Column(String(128), nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    used = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
