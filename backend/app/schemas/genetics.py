from typing import Optional
from datetime import datetime
from pydantic import BaseModel, ConfigDict


class GeneticFileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    filename: str
    file_size_bytes: int
    genome_assembly: str
    status: str
    error_message: Optional[str] = None
    total_variants_detected: int = 0
    annotated_variants_count: int = 0
    processing_started_at: Optional[datetime] = None
    processing_completed_at: Optional[datetime] = None
    created_at: datetime


class VariantSummary(BaseModel):
    total_parsed: int
    valid_variants: int
    skipped_records: int
    ti_tv_ratio: Optional[float] = None
    annotated_findings_count: int
    assembly: str
