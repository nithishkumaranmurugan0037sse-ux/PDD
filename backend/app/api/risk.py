from typing import List
from fastapi import APIRouter, HTTPException, status, Depends
from sqlalchemy.orm import Session, joinedload
from app.core.database import get_db
from app.core.security import get_current_user_id
from app.models.db_models import (
    Profile, LifestyleAssessment, FamilyHistory, GeneticFileMetadata,
    RiskAssessment, RiskAssessmentFinding
)
from app.schemas.risk import RiskEvaluationRequest, RiskAssessmentResponse
from app.risk_engine.calculator import risk_calculator
from app.risk_engine.models import MODEL_REGISTRY

router = APIRouter(prefix="/risk", tags=["Risk Prediction Engine"])


@router.post("/evaluate", response_model=List[RiskAssessmentResponse])
async def evaluate_risk(
    payload: RiskEvaluationRequest,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    # Retrieve user's latest lifestyle
    latest_lifestyle = (
        db.query(LifestyleAssessment)
        .filter(LifestyleAssessment.user_id == user_id)
        .order_by(LifestyleAssessment.created_at.desc())
        .first()
    )
    lifestyle_dict = None
    if latest_lifestyle:
        lifestyle_dict = {
            "bmi": latest_lifestyle.bmi,
            "smoking_status": latest_lifestyle.smoking_status,
            "physical_activity_level": latest_lifestyle.physical_activity_level,
            "dietary_pattern": latest_lifestyle.dietary_pattern,
            "sleep_hours_avg": latest_lifestyle.sleep_hours_avg,
        }

    # Retrieve user's family history
    family_rows = db.query(FamilyHistory).filter(FamilyHistory.user_id == user_id).all()
    family_list = [
        {
            "condition_name": r.condition_name,
            "relationship": r.relationship_type,
            "age_of_onset": r.age_of_onset,
        }
        for r in family_rows
    ]

    # Verify genetic file ownership if file_id specified (prevents IDOR!)
    findings = []
    file_id = payload.file_id
    target_file = None
    if file_id:
        target_file = (
            db.query(GeneticFileMetadata)
            .filter(GeneticFileMetadata.id == file_id, GeneticFileMetadata.user_id == user_id)
            .first()
        )
        if not target_file:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Genetic file not found")
    else:
        target_file = (
            db.query(GeneticFileMetadata)
            .filter(GeneticFileMetadata.user_id == user_id)
            .order_by(GeneticFileMetadata.created_at.desc())
            .first()
        )
        if target_file:
            file_id = target_file.id

    if target_file and target_file.cached_findings:
        findings = target_file.cached_findings

    disease_ids = payload.disease_ids or list(MODEL_REGISTRY.keys())
    created_assessments: List[RiskAssessment] = []

    for d_id in disease_ids:
        if d_id not in MODEL_REGISTRY:
            continue

        result = risk_calculator.calculate_assessment(
            user_id=user_id,
            disease_id=d_id,
            genetic_findings=findings,
            lifestyle_data=lifestyle_dict,
            family_history_list=family_list,
            file_id=file_id,
        )

        assessment_row = RiskAssessment(
            id=result["id"],
            user_id=user_id,
            file_id=file_id,
            disease_id=result["disease_id"],
            disease_name=result["disease_name"],
            model_version_id=result["model_version_id"],
            risk_category=result["risk_category"],
            relative_risk_ratio=result["relative_risk_ratio"],
            absolute_risk_percent=result["absolute_risk_percent"],
            population_baseline_percent=result["population_baseline_percent"],
            confidence_level=result["confidence_level"],
            genetic_contribution_summary=result["genetic_contribution_summary"],
            lifestyle_contribution_summary=result["lifestyle_contribution_summary"],
            family_history_contribution_summary=result["family_history_contribution_summary"],
            contributing_factors=result["contributing_factors"],
            clinical_limitations=result["clinical_limitations"],
            actionable_recommendations=result["actionable_recommendations"],
            created_at=result["created_at"],
        )

        for f in result.get("findings", []):
            finding_row = RiskAssessmentFinding(
                id=f["id"],
                assessment_id=assessment_row.id,
                variant_id=f["variant_id"],
                gene_symbol=f["gene_symbol"],
                chromosome=f["chromosome"],
                position=f["position"],
                reference_allele=f["reference_allele"],
                alternate_allele=f["alternate_allele"],
                user_genotype=f["user_genotype"],
                clinical_significance=f["clinical_significance"],
                source_database=f["source_database"],
                odds_ratio=f.get("odds_ratio"),
                effect_description=f["effect_description"],
                pubmed_citation=f.get("pubmed_citation"),
            )
            assessment_row.findings.append(finding_row)

        db.add(assessment_row)
        created_assessments.append(assessment_row)

    db.commit()
    for row in created_assessments:
        db.refresh(row)

    return created_assessments


@router.get("/assessments", response_model=List[RiskAssessmentResponse])
async def list_assessments(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    return (
        db.query(RiskAssessment)
        .options(joinedload(RiskAssessment.findings))
        .filter(RiskAssessment.user_id == user_id)
        .order_by(RiskAssessment.created_at.desc())
        .all()
    )


@router.get("/assessments/{assessment_id}", response_model=RiskAssessmentResponse)
async def get_assessment(
    assessment_id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    row = (
        db.query(RiskAssessment)
        .options(joinedload(RiskAssessment.findings))
        .filter(RiskAssessment.id == assessment_id, RiskAssessment.user_id == user_id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assessment not found")
    return row


@router.get("/report/{assessment_id}/export")
async def export_assessment_report(
    assessment_id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    target = (
        db.query(RiskAssessment)
        .filter(RiskAssessment.id == assessment_id, RiskAssessment.user_id == user_id)
        .first()
    )
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assessment not found")

    profile = db.query(Profile).filter(Profile.id == user_id).first()
    return {
        "report_id": target.id,
        "generated_at": target.created_at.isoformat(),
        "platform": "GeneRisk Health Risk Prediction Engine",
        "disclaimer": (
            "EDUCATIONAL REPORT ONLY. This document is not a medical diagnosis or prognostic certainty. "
            "Please discuss these findings with a qualified healthcare physician or certified genetic counselor."
        ),
        "patient_summary": {
            "display_name": profile.display_name if profile else "Anonymous",
            "biological_sex": profile.biological_sex if profile and profile.biological_sex else "Not specified",
            "ethnicity": profile.ethnicity if profile and profile.ethnicity else "Not specified",
        },
        "condition": target.disease_name,
        "model_version": target.model_version_id,
        "risk_category": target.risk_category,
        "relative_risk_ratio": target.relative_risk_ratio,
        "absolute_risk_percent": target.absolute_risk_percent,
        "population_baseline_percent": target.population_baseline_percent,
        "confidence_level": target.confidence_level,
        "summaries": {
            "genetic": target.genetic_contribution_summary,
            "lifestyle": target.lifestyle_contribution_summary,
            "family_history": target.family_history_contribution_summary,
        },
        "actionable_recommendations": target.actionable_recommendations,
        "clinical_limitations": target.clinical_limitations,
    }
