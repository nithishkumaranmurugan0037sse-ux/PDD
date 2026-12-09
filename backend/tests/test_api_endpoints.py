import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "healthy"

def test_disease_catalog_public_access():
    res = client.get("/api/diseases")
    assert res.status_code == 200
    items = res.json()
    assert len(items) >= 5
    disease_ids = [d["id"] for d in items]
    assert "type_2_diabetes" in disease_ids
    assert "coronary_artery_disease" in disease_ids

    # Detail view
    res_detail = client.get("/api/diseases/type_2_diabetes")
    assert res_detail.status_code == 200
    assert res_detail.json()["name"] == "Type 2 Diabetes Mellitus"

def test_auth_registration_and_login():
    email = "researcher@generisk.org"
    password = "StrongPassword123!"

    # Register
    reg_res = client.post("/api/auth/register", json={
        "email": email,
        "password": password,
        "full_name": "Dr. Rosalind Franklin",
        "display_name": "Rosalind"
    })
    assert reg_res.status_code == 201
    reg_data = reg_res.json()
    assert "access_token" in reg_data
    assert reg_data["user"]["email"] == email

    token = reg_data["access_token"]
    auth_headers = {"Authorization": f"Bearer {token}"}

    # Get Me
    me_res = client.get("/api/auth/me", headers=auth_headers)
    assert me_res.status_code == 200
    assert me_res.json()["display_name"] == "Rosalind"

    # Login
    login_res = client.post("/api/auth/login", json={
        "email": email,
        "password": password
    })
    assert login_res.status_code == 200
    assert "access_token" in login_res.json()

def test_lifestyle_and_family_history_workflows():
    # Register user
    reg_res = client.post("/api/auth/register", json={
        "email": "clinical.user@generisk.org",
        "password": "Password123!"
    })
    token = reg_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Submit lifestyle
    life_res = client.post("/api/lifestyle", headers=headers, json={
        "smoking_status": "never",
        "alcohol_intake": "moderate",
        "physical_activity_level": "moderate",
        "sleep_hours_avg": 7.5,
        "dietary_pattern": "mediterranean",
        "bmi": 24.2
    })
    assert life_res.status_code == 201
    assert life_res.json()["bmi"] == 24.2

    # Get lifestyle
    get_life = client.get("/api/lifestyle", headers=headers)
    assert get_life.status_code == 200
    assert get_life.json()["dietary_pattern"] == "mediterranean"

    # Add Family History
    fam_res = client.post("/api/family-history", headers=headers, json={
        "condition_name": "Coronary Artery Disease",
        "relationship": "parent",
        "age_of_onset": 52
    })
    assert fam_res.status_code == 201
    fam_id = fam_res.json()["id"]

    # List Family History
    list_fam = client.get("/api/family-history", headers=headers)
    assert list_fam.status_code == 200
    assert len(list_fam.json()) == 1

    # Delete Family History
    del_res = client.delete(f"/api/family-history/{fam_id}", headers=headers)
    assert del_res.status_code == 204

def test_vcf_upload_and_risk_evaluation():
    # Register user
    reg = client.post("/api/auth/register", json={
        "email": "vcf.tester@generisk.org",
        "password": "Password123!"
    })
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Download synthetic sample VCF
    sample_res = client.get("/api/genetics/sample-vcf")
    assert sample_res.status_code == 200
    vcf_bytes = sample_res.content

    # Upload synthetic VCF
    files = {"file": ("test_sample.vcf", vcf_bytes, "text/plain")}
    data = {"genome_assembly": "GRCh38"}
    upload_res = client.post("/api/genetics/upload", headers=headers, files=files, data=data)
    assert upload_res.status_code == 201
    file_id = upload_res.json()["id"]
    assert upload_res.json()["total_variants_detected"] > 0

    # Evaluate risk
    eval_res = client.post("/api/risk/evaluate", headers=headers, json={"file_id": file_id})
    assert eval_res.status_code == 200
    assessments = eval_res.json()
    assert len(assessments) >= 5

    # Check assessment details
    assessment_id = assessments[0]["id"]
    detail_res = client.get(f"/api/risk/assessments/{assessment_id}", headers=headers)
    assert detail_res.status_code == 200
    assert detail_res.json()["id"] == assessment_id
