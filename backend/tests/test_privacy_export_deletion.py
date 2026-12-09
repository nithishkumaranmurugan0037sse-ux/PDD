import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_privacy_data_export_and_account_deletion():
    reg = client.post("/api/auth/register", json={
        "email": "privacy.test@generisk.org",
        "password": "PrivacyPassword123!",
        "full_name": "Ada Lovelace",
        "display_name": "Ada"
    })
    assert reg.status_code == 201
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    client.post("/api/lifestyle", headers=headers, json={
        "smoking_status": "never",
        "alcohol_intake": "none",
        "physical_activity_level": "active",
        "sleep_hours_avg": 8.0,
        "dietary_pattern": "plant_based",
        "bmi": 21.5
    })
    client.post("/api/family-history", headers=headers, json={
        "condition_name": "Glaucoma",
        "relationship": "maternal_grandparent"
    })

    export_res = client.get("/api/user/export", headers=headers)
    assert export_res.status_code == 200
    export_data = export_res.json()
    assert export_data["profile"]["full_name"] == "Ada Lovelace"
    assert len(export_data["lifestyle_history"]) == 1
    assert len(export_data["family_history"]) == 1

    del_res = client.delete("/api/user/account", headers=headers)
    assert del_res.status_code == 200
    assert del_res.json()["status"] == "success"

    login_after = client.post("/api/auth/login", json={
        "email": "privacy.test@generisk.org",
        "password": "PrivacyPassword123!"
    })
    assert login_after.status_code == 401


def test_user_data_isolation_and_idor():
    user_a = client.post("/api/auth/register", json={
        "email": "user.a@generisk.org",
        "password": "PasswordA123!"
    }).json()
    headers_a = {"Authorization": f"Bearer {user_a['access_token']}"}

    user_b = client.post("/api/auth/register", json={
        "email": "user.b@generisk.org",
        "password": "PasswordB123!"
    }).json()
    headers_b = {"Authorization": f"Bearer {user_b['access_token']}"}

    # User A uploads sample VCF and evaluates risk
    sample_vcf = client.get("/api/genetics/sample-vcf").content
    upload_a = client.post(
        "/api/genetics/upload",
        headers=headers_a,
        files={"file": ("a.vcf", sample_vcf, "text/plain")},
        data={"genome_assembly": "GRCh38"},
    ).json()
    eval_a = client.post("/api/risk/evaluate", headers=headers_a, json={"file_id": upload_a["id"]}).json()
    fam_a = client.post("/api/family-history", headers=headers_a, json={
        "condition_name": "User A Private Medical Record",
        "relationship": "parent"
    }).json()

    # User B cannot read or delete User A's family history, VCF file, or risk assessment
    assert len(client.get("/api/family-history", headers=headers_b).json()) == 0
    assert client.delete(f"/api/family-history/{fam_a['id']}", headers=headers_b).status_code == 404
    assert client.get(f"/api/genetics/files/{upload_a['id']}", headers=headers_b).status_code == 404
    assert client.post("/api/risk/evaluate", headers=headers_b, json={"file_id": upload_a["id"]}).status_code == 404
    assert client.get(f"/api/risk/assessments/{eval_a[0]['id']}", headers=headers_b).status_code == 404

    # Unauthenticated requests blocked with 401
    assert client.get("/api/profile").status_code == 401
    assert client.get("/api/user/export", headers={"Authorization": "Bearer invalid.jwt.token"}).status_code == 401


def test_security_headers_present():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.headers.get("x-content-type-options") == "nosniff"
    assert res.headers.get("x-frame-options") == "DENY"
    assert res.headers.get("cache-control") == "no-store"
