from typing import List, Dict, Any, Optional
from datetime import date
from pydantic import BaseModel

class DiseaseEvidenceSource(BaseModel):
    source: str
    url: Optional[str] = None
    pmid: Optional[str] = None

class DiseaseListItem(BaseModel):
    id: str
    name: str
    category: str
    key_genes: List[str]
    overview: str

class DiseaseDetailResponse(BaseModel):
    id: str
    name: str
    category: str
    overview: str
    biological_basis: str
    key_genes: List[str]
    symptoms: List[str]
    risk_factors: List[str]
    prevention_guidelines: List[str]
    screening_recommendations: List[str]
    consultation_advice: str
    evidence_sources: List[Dict[str, Any]]
    last_reviewed_date: date
