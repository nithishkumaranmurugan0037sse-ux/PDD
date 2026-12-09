import hashlib
import os
import re
import uuid
from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, HTTPException, status, Depends, UploadFile, File, Form
from fastapi.responses import PlainTextResponse
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.database import get_db
from app.core.security import get_current_user_id
from app.models.db_models import GeneticFileMetadata
from app.schemas.genetics import GeneticFileResponse, VariantSummary
from app.genetics.vcf_parser import VCFParser

router = APIRouter(prefix="/genetics", tags=["Genetics & VCF Processing"])

SAMPLE_VCF_PATH = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    "genetics", "data", "sample_synthetic_grch38.vcf"
)


def _sanitize_filename(raw_name: str) -> str:
    base = os.path.basename(raw_name or "upload.vcf")
    cleaned = re.sub(r"[^A-Za-z0-9._-]", "_", base)
    return cleaned[:120] or "upload.vcf"


@router.post("/upload", response_model=GeneticFileResponse, status_code=status.HTTP_201_CREATED)
async def upload_vcf_file(
    file: UploadFile = File(...),
    genome_assembly: str = Form("GRCh38"),
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    safe_orig_name = _sanitize_filename(file.filename or "unknown.vcf")
    if not (safe_orig_name.lower().endswith(".vcf") or safe_orig_name.lower().endswith(".vcf.gz")):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file format. Please upload a standard .vcf or compressed .vcf.gz file."
        )

    if genome_assembly not in ["GRCh37", "GRCh38"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Genome assembly must be explicitly specified as GRCh37 or GRCh38."
        )

    content = await file.read()
    if len(content) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty."
        )
    if len(content) > settings.MAX_UPLOAD_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum upload size of {settings.MAX_UPLOAD_SIZE_BYTES / (1024*1024):.0f}MB."
        )

    file_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc)
    user_upload_dir = os.path.join(settings.UPLOAD_DIR, user_id)
    os.makedirs(user_upload_dir, exist_ok=True)
    file_path = os.path.join(user_upload_dir, f"{file_id}_{safe_orig_name}")

    with open(file_path, "wb") as f:
        f.write(content)

    checksum = hashlib.sha256(content).hexdigest()
    parser = VCFParser(target_assembly=genome_assembly)

    try:
        parse_result = parser.parse_bytes(content, safe_orig_name)
    except Exception:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Malformed or unsupported VCF file encountered during parsing."
        )

    file_record = GeneticFileMetadata(
        id=file_id,
        user_id=user_id,
        filename=safe_orig_name,
        file_size_bytes=len(content),
        genome_assembly=parse_result.assembly,
        storage_path=file_path,
        file_checksum=checksum,
        status="completed",
        error_message=None,
        total_variants_detected=parse_result.valid_variants,
        annotated_variants_count=len(parse_result.annotated_findings),
        parse_summary=parse_result.to_summary_dict(),
        cached_findings=parse_result.annotated_findings,
        processing_started_at=now,
        processing_completed_at=datetime.now(timezone.utc),
        created_at=now,
    )
    db.add(file_record)
    db.commit()
    db.refresh(file_record)
    return file_record


@router.get("/files", response_model=List[GeneticFileResponse])
async def list_user_files(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    return (
        db.query(GeneticFileMetadata)
        .filter(GeneticFileMetadata.user_id == user_id)
        .order_by(GeneticFileMetadata.created_at.asc())
        .all()
    )


@router.get("/files/{file_id}", response_model=GeneticFileResponse)
async def get_file_metadata(
    file_id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    record = (
        db.query(GeneticFileMetadata)
        .filter(GeneticFileMetadata.id == file_id, GeneticFileMetadata.user_id == user_id)
        .first()
    )
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Genetic file not found")
    return record


@router.get("/files/{file_id}/summary", response_model=VariantSummary)
async def get_file_variant_summary(
    file_id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    record = (
        db.query(GeneticFileMetadata)
        .filter(GeneticFileMetadata.id == file_id, GeneticFileMetadata.user_id == user_id)
        .first()
    )
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Genetic file not found")

    parse_summary = record.parse_summary or {}
    return {
        "total_parsed": parse_summary.get("total_records_read", record.total_variants_detected),
        "valid_variants": record.total_variants_detected,
        "skipped_records": parse_summary.get("skipped_malformed", 0),
        "ti_tv_ratio": parse_summary.get("ti_tv_ratio"),
        "annotated_findings_count": record.annotated_variants_count,
        "assembly": record.genome_assembly,
    }


@router.get("/sample-vcf")
async def download_sample_vcf():
    """Provides sample synthetic VCF for instant testing."""
    if not os.path.exists(SAMPLE_VCF_PATH):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sample file not found")

    with open(SAMPLE_VCF_PATH, "r", encoding="utf-8") as f:
        content = f.read()

    return PlainTextResponse(
        content=content,
        media_type="text/plain",
        headers={"Content-Disposition": "attachment; filename=sample_synthetic_grch38.vcf"},
    )
