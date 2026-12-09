import pytest
from app.risk_engine.calculator import risk_calculator

def test_type_2_diabetes_risk_calculation():
    # Synthetic user with TCF7L2 risk allele, elevated BMI, and family history
    findings = [{
        "disease_id": "type_2_diabetes",
        "variant_id": "rs7903146",
        "gene_symbol": "TCF7L2",
        "alternate_allele": "T",
        "user_genotype": "C/T",
        "odds_ratio": 1.37,
        "clinical_significance": "Risk Allele"
    }]
    lifestyle = {
        "bmi": 31.0,
        "smoking_status": "never",
        "physical_activity_level": "sedentary",
        "dietary_pattern": "standard_western",
        "sleep_hours_avg": 7.0
    }
    family = [{
        "condition_name": "Type 2 Diabetes",
        "relationship": "parent"
    }]

    assessment = risk_calculator.calculate_assessment(
        user_id="test-user-1",
        disease_id="type_2_diabetes",
        genetic_findings=findings,
        lifestyle_data=lifestyle,
        family_history_list=family
    )

    assert assessment["disease_id"] == "type_2_diabetes"
    assert assessment["risk_category"] in ["moderately_elevated", "significantly_elevated"]
    assert assessment["relative_risk_ratio"] > 1.2
    assert assessment["absolute_risk_percent"] > assessment["population_baseline_percent"]
    assert assessment["confidence_level"] == "high"
    assert len(assessment["actionable_recommendations"]) > 0

def test_brca1_pathogenic_variant_screening():
    # User with BRCA1 pathogenic frameshift variant
    findings = [{
        "disease_id": "hereditary_breast_ovarian_cancer",
        "variant_id": "VCV000017658",
        "gene_symbol": "BRCA1",
        "alternate_allele": "A",
        "user_genotype": "G/A",
        "odds_ratio": 15.0,
        "clinical_significance": "Pathogenic"
    }]

    assessment = risk_calculator.calculate_assessment(
        user_id="test-user-2",
        disease_id="hereditary_breast_ovarian_cancer",
        genetic_findings=findings
    )

    assert assessment["risk_category"] == "pathogenic_variant_detected"
    assert assessment["absolute_risk_percent"] >= 50.0
    assert "Genetic Counselor" in assessment["actionable_recommendations"][0]

def test_missing_inputs_confidence_downgrade():
    # User with no findings, no lifestyle, no family history
    assessment = risk_calculator.calculate_assessment(
        user_id="test-user-3",
        disease_id="coronary_artery_disease",
        genetic_findings=[]
    )

    assert assessment["confidence_level"] == "limited_evidence"
    assert assessment["risk_category"] == "average_population_risk"
    assert assessment["relative_risk_ratio"] == 1.0
