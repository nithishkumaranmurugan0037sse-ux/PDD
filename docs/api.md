# GeneRisk – REST API Reference

The GeneRisk backend is implemented in Python using FastAPI. All authenticated endpoints require a valid JWT Bearer token in the `Authorization` HTTP header:

```http
Authorization: Bearer <access_token>
```

---

## Base URLs
- **Local Development**: `http://localhost:8000/api`
- **Interactive Swagger Documentation**: `http://localhost:8000/docs`
- **ReDoc Documentation**: `http://localhost:8000/redoc`

---

## 1. System Health

### `GET /api/health`
Health check for cloud host liveness probes.
- **Response `200 OK`**:
  ```json
  {
    "status": "healthy",
    "service": "GeneRisk",
    "environment": "development",
    "version": "1.0.0"
  }
  ```

---

## 2. Authentication

### `POST /api/auth/register`
Creates a new user account, initializes profile, records consent, and returns a JWT access token.
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "StrongPassword123!",
    "full_name": "Jane Doe",
    "display_name": "Jane",
    "consent_given": true
  }
  ```
- **Response `201 Created`**:
  ```json
  {
    "access_token": "eyJhbGciOi...",
    "token_type": "bearer",
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "full_name": "Jane Doe",
      "display_name": "Jane",
      "created_at": "2026-10-29T10:00:00Z"
    }
  }
  ```

### `POST /api/auth/login`
Authenticates existing credentials and returns a session token.
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "StrongPassword123!"
  }
  ```

### `GET /api/auth/me` *(Protected)*
Returns currently authenticated user profile.

### `POST /api/auth/password-reset-request`
Generates password reset instructions and token.

### `POST /api/auth/password-reset-confirm`
Updates password using reset token.

---

## 3. User Profile & Demographics

### `GET /api/profile` *(Protected)*
Returns user's demographic profile (biological sex, DOB, ethnicity, phone).

### `PUT /api/profile` *(Protected)*
Updates demographic profile.
- **Request Body**:
  ```json
  {
    "full_name": "Jane Doe",
    "display_name": "Jane",
    "date_of_birth": "1990-05-15",
    "biological_sex": "female",
    "ethnicity": "European",
    "phone": "+1 (555) 123-4567"
  }
  ```

---

## 4. Lifestyle Questionnaire

### `GET /api/lifestyle` *(Protected)*
Returns the most recent lifestyle assessment.

### `POST /api/lifestyle` *(Protected)*
Submits a new lifestyle factor snapshot.
- **Request Body**:
  ```json
  {
    "smoking_status": "never",
    "alcohol_intake": "none",
    "physical_activity_level": "active",
    "sleep_hours_avg": 7.5,
    "dietary_pattern": "mediterranean",
    "bmi": 23.5,
    "blood_pressure_systolic": 118,
    "blood_pressure_diastolic": 76,
    "fasting_glucose_mg_dl": 92.0
  }
  ```

---

## 5. Family Medical Pedigree

### `GET /api/family-history` *(Protected)*
Lists all documented relatives and conditions.

### `POST /api/family-history` *(Protected)*
Records a relative's diagnosed condition.
- **Request Body**:
  ```json
  {
    "condition_name": "Type 2 Diabetes",
    "relationship": "parent",
    "age_of_onset": 52,
    "is_maternal": true,
    "notes": "Diagnosed with adult-onset diabetes"
  }
  ```

### `DELETE /api/family-history/{record_id}` *(Protected)*
Removes a family history record.

---

## 6. Genetics & VCF Processing

### `POST /api/genetics/upload` *(Protected)*
Uploads and parses a `.vcf` or `.vcf.gz` file.
- **Content-Type**: `multipart/form-data`
- **Fields**:
  - `file`: Binary file stream
  - `genome_assembly`: `GRCh38` or `GRCh37`
- **Response `201 Created`**:
  ```json
  {
    "id": "uuid",
    "filename": "patient_sample.vcf",
    "file_size_bytes": 145028,
    "genome_assembly": "GRCh38",
    "status": "completed",
    "total_variants_detected": 12,
    "annotated_variants_count": 3
  }
  ```

### `GET /api/genetics/files` *(Protected)*
Lists user's uploaded genetic files.

### `GET /api/genetics/files/{file_id}/summary` *(Protected)*
Returns variant QC metrics (valid variants, Ti/Tv ratio, skipped records).

### `GET /api/genetics/sample-vcf` *(Public)*
Downloads the bundled synthetic GRCh38 sample VCF file for instant testing.

---

## 7. Disease Information Library

### `GET /api/diseases` *(Public)*
Returns listing of all supported conditions and key genes.

### `GET /api/diseases/{disease_id}` *(Public)*
Returns complete biological basis, symptoms, risk factors, screening guidelines, and clinical consultation recommendations for a specific disease.

---

## 8. Risk Assessment Engine

### `POST /api/risk/evaluate` *(Protected)*
Computes multi-factorial risk predictions across selected or all supported conditions.
- **Request Body**:
  ```json
  {
    "file_id": "optional-file-uuid",
    "disease_ids": ["type_2_diabetes", "coronary_artery_disease"]
  }
  ```
- **Response `200 OK`**:
  Array of `RiskAssessmentResponse` objects containing category, relative risk ratio, absolute risk %, confidence score, factor summaries, and clinical recommendations.

### `GET /api/risk/assessments` *(Protected)*
Returns all previously computed assessments (chronological history).

### `GET /api/risk/assessments/{assessment_id}` *(Protected)*
Returns a single assessment with individual variant findings.

### `GET /api/risk/report/{assessment_id}/export` *(Protected)*
Returns structured clinical summary for PDF / report printing.

---

## 9. Privacy & Account Governance

### `POST /api/user/consent` *(Protected)*
Logs user consent audit trail.

### `GET /api/user/export` *(Protected)*
Exports complete personal health archive (GDPR Right to Data Portability).

### `DELETE /api/user/account` *(Protected)*
Permanently erases account, credentials, and cascades deletion across all stored genetic files, lifestyle records, family history, and risk assessments (GDPR Right to Erasure).
