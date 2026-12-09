import uuid
from typing import List, Dict, Any, Optional
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class RiskEvaluationRequest(BaseModel):
    file_id: Optional[str] = Field(None, description="Uploaded genetic file ID to include")
    disease_ids: Optional[List[str]] = Field(None, description="Specific disease IDs to evaluate, or evaluate all if omitted")


class FindingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    variant_id: str
    gene_symbol: str
    chromosome: str
    position: int
    reference_allele: str
    alternate_allele: str
    user_genotype: str
    clinical_significance: str
    source_database: str
    odds_ratio: Optional[float] = None
    effect_description: str
    pubmed_citation: Optional[str] = None


class RiskAssessmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    file_id: Optional[str] = None
    disease_id: str
    disease_name: str
    model_version_id: str
    risk_category: str
    relative_risk_ratio: Optional[float] = None
    absolute_risk_percent: Optional[float] = None
    population_baseline_percent: Optional[float] = None
    confidence_level: str
    genetic_contribution_summary: str
    lifestyle_contribution_summary: str
    family_history_contribution_summary: str
    contributing_factors: Dict[str, Any]
    clinical_limitations: str
    actionable_recommendations: List[str]
    findings: List[FindingResponse] = []
    created_at: datetime
