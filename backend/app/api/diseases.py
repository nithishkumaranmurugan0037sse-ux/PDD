from typing import List
from fastapi import APIRouter, HTTPException, status
from app.core.database import DISEASE_CATALOG
from app.schemas.disease import DiseaseListItem, DiseaseDetailResponse

router = APIRouter(prefix="/diseases", tags=["Disease Information Library"])


@router.get("", response_model=List[DiseaseListItem])
async def list_diseases():
    return [
        {
            "id": d["id"],
            "name": d["name"],
            "category": d["category"],
            "key_genes": d["key_genes"],
            "overview": d["overview"],
        }
        for d in DISEASE_CATALOG.values()
    ]


@router.get("/{disease_id}", response_model=DiseaseDetailResponse)
async def get_disease_detail(disease_id: str):
    disease = DISEASE_CATALOG.get(disease_id)
    if not disease:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Disease information for '{disease_id}' was not found in the catalog.",
        )
    return disease
