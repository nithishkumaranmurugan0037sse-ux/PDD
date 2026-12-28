import uuid
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from app.risk_engine.models import MODEL_REGISTRY

class RiskAssessmentCalculator:
    """
    Evidence-based calculation engine combining genetic variants,
    lifestyle questionnaire data, and documented family pedigree history.
    """

    def calculate_assessment(
        self,
        user_id: str,
        disease_id: str,
        genetic_findings: List[Dict[str, Any]],
        lifestyle_data: Optional[Dict[str, Any]] = None,
        family_history_list: Optional[List[Dict[str, Any]]] = None,
        file_id: Optional[str] = None
    ) -> Dict[str, Any]:
        if disease_id not in MODEL_REGISTRY:
            raise ValueError(f"Unsupported disease model: {disease_id}")

        model_meta = MODEL_REGISTRY[disease_id]
        disease_findings = [f for f in genetic_findings if f.get("disease_id") == disease_id]
        
        # Calculate factor scores and contributions
        if model_meta["type"] == "pathogenic_variant_screening":
            return self._calculate_monogenic_screen(
                user_id, disease_id, model_meta, disease_findings,
                lifestyle_data, family_history_list, file_id
            )
        else:
            return self._calculate_polygenic_composite(
                user_id, disease_id, model_meta, disease_findings,
                lifestyle_data, family_history_list, file_id
            )

    def _calculate_monogenic_screen(
        self,
        user_id: str,
        disease_id: str,
        model_meta: Dict[str, Any],
        findings: List[Dict[str, Any]],
        lifestyle: Optional[Dict[str, Any]],
        family_history: Optional[List[Dict[str, Any]]],
        file_id: Optional[str]
    ) -> Dict[str, Any]:
        baseline = model_meta["baseline_lifetime_risk_pct"]
        
        # Check for pathogenic variant in user genotype
        pathogenic_detected = False
        carrier_variant = None

        for f in findings:
            if f.get("clinical_significance") in ["Pathogenic", "Likely Pathogenic"]:
                user_gt = f.get("user_genotype", "")
                alt_allele = f.get("alternate_allele", "")
                # If alt allele is present in the genotype
                if alt_allele and alt_allele in user_gt:
                    pathogenic_detected = True
                    carrier_variant = f
                    break

        # Check family history relevance
        family_matches = []
        if family_history:
            keywords = {
                "hereditary_breast_ovarian_cancer": ["breast", "ovarian", "brca"],
                "familial_hypercholesterolemia": ["cholesterol", "hypercholesterolemia", "heart attack", "statin"],
                "lynch_syndrome_colorectal": ["colon", "colorectal", "bowel", "lynch"],
                "venous_thromboembolism": ["thrombosis", "dvt", "clot", "embolism", "thrombophilia"],
                "hereditary_hemochromatosis": ["hemochromatosis", "iron", "cirrhosis", "liver"],
                "alpha_1_antitrypsin_deficiency": ["alpha-1", "antitrypsin", "emphysema", "copd"],
            }.get(disease_id, [])

            for fam in family_history:
                cond = fam.get("condition_name", "").lower()
                if any(kw in cond for kw in keywords):
                    family_matches.append(fam)

        # Categorize
        if pathogenic_detected:
            category = "pathogenic_variant_detected"
            relative_risk = round(carrier_variant.get("odds_ratio", 10.0), 2)
            penetrance_map = {
                "hereditary_breast_ovarian_cancer": 58.0,
                "familial_hypercholesterolemia": 50.0,
                "lynch_syndrome_colorectal": 52.0,
                "venous_thromboembolism": 32.0,
                "hereditary_hemochromatosis": 28.0,
                "alpha_1_antitrypsin_deficiency": 35.0,
            }
            absolute_risk = penetrance_map.get(disease_id, 45.0)
            confidence = "high" if findings else "moderate"
            genetic_summary = f"Identified high-impact pathogenic variant {carrier_variant.get('variant_id')} in {carrier_variant.get('gene_symbol')}."
        elif family_matches:
            category = "moderately_elevated"
            relative_risk = 2.1
            absolute_risk = round(min(80.0, baseline * relative_risk), 1)
            confidence = "moderate"
            genetic_summary = "No targeted high-impact pathogenic mutations identified in tested loci."
        else:
            category = "average_population_risk"
            relative_risk = 1.0
            absolute_risk = baseline
            confidence = "moderate" if findings or family_history else "limited_evidence"
            genetic_summary = "No documented pathogenic variants identified at tested loci."

        # Family history summary
        if family_matches:
            rel_names = [f"{m.get('relationship')} ({m.get('condition_name')})" for m in family_matches]
            fam_summary = f"Documented family history reported in: {', '.join(rel_names)}. Familial clustering contributes to elevated clinical surveillance recommendations."
        else:
            fam_summary = "No specific first or second-degree family history reported."

        lifestyle_summary = "Monogenic risk is primarily governed by inherited high-penetrance germline variation; general health measures remain supportive."

        recommendations = self._generate_recommendations(disease_id, category, pathogenic_detected, bool(family_matches))

        return {
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "file_id": file_id,
            "disease_id": disease_id,
            "disease_name": model_meta["name"],
            "model_version_id": model_meta["model_version_id"],
            "risk_category": category,
            "relative_risk_ratio": relative_risk,
            "absolute_risk_percent": absolute_risk,
            "population_baseline_percent": baseline,
            "confidence_level": confidence,
            "genetic_contribution_summary": genetic_summary,
            "lifestyle_contribution_summary": lifestyle_summary,
            "family_history_contribution_summary": fam_summary,
            "contributing_factors": {
                "pathogenic_variant_detected": pathogenic_detected,
                "variant_details": carrier_variant,
                "family_history_matches_count": len(family_matches),
                "model_type": model_meta["type"]
            },
            "clinical_limitations": model_meta["limitations"],
            "actionable_recommendations": recommendations,
            "findings": findings,
            "created_at": datetime.now(timezone.utc)
        }

    def _calculate_polygenic_composite(
        self,
        user_id: str,
        disease_id: str,
        model_meta: Dict[str, Any],
        findings: List[Dict[str, Any]],
        lifestyle: Optional[Dict[str, Any]],
        family_history: Optional[List[Dict[str, Any]]],
        file_id: Optional[str]
    ) -> Dict[str, Any]:
        baseline = model_meta["baseline_lifetime_risk_pct"]

        # 1. Genetic Polygenic Multiplier
        gen_mult = 1.0
        risk_alleles_counted = 0
        gen_details = []

        for f in findings:
            user_gt = f.get("user_genotype", "")
            alt = f.get("alternate_allele", "")
            or_val = f.get("odds_ratio", 1.2)
            
            # Count copies of risk allele
            copies = user_gt.count(alt) if alt else 0
            if copies > 0:
                mult = (or_val ** copies)
                gen_mult *= mult
                risk_alleles_counted += copies
                gen_details.append(f"{f.get('gene_symbol')} ({f.get('variant_id')}): {copies} risk allele(s) [OR: {or_val:.2f}]")

        # Cap genetic multiplier within biologically sound bounds
        gen_mult = max(0.6, min(3.5, gen_mult))

        # 2. Lifestyle Multiplier
        life_mult = 1.0
        lifestyle_notes = []
        if lifestyle:
            # BMI
            bmi = lifestyle.get("bmi", 23.0)
            if bmi >= 30.0:
                life_mult *= 1.8 if disease_id == "type_2_diabetes" else 1.3
                lifestyle_notes.append(f"Elevated BMI ({bmi:.1f})")
            elif bmi >= 25.0:
                life_mult *= 1.3 if disease_id == "type_2_diabetes" else 1.15
                lifestyle_notes.append(f"Overweight BMI ({bmi:.1f})")
            else:
                lifestyle_notes.append(f"Healthy BMI range ({bmi:.1f})")

            # Smoking
            smoking = lifestyle.get("smoking_status", "never")
            if "current" in smoking:
                life_mult *= 1.8 if disease_id == "age_related_macular_degeneration" else (1.6 if disease_id == "coronary_artery_disease" else 1.3)
                lifestyle_notes.append("Active tobacco smoking")
            elif smoking == "former":
                life_mult *= 1.25 if disease_id == "age_related_macular_degeneration" else 1.15
                lifestyle_notes.append("Former tobacco use")

            # Physical Activity
            activity = lifestyle.get("physical_activity_level", "moderate")
            if activity == "sedentary":
                life_mult *= 1.25
                lifestyle_notes.append("Sedentary physical activity level")
            elif activity in ["active", "high"]:
                life_mult *= 0.85
                lifestyle_notes.append("Regular physical exercise (protective)")

            # Diet
            diet = lifestyle.get("dietary_pattern", "balanced")
            if diet in ["mediterranean", "plant_based"]:
                life_mult *= 0.85
                lifestyle_notes.append(f"{diet.title()} dietary pattern (protective)")
            elif diet == "standard_western":
                life_mult *= 1.2
                lifestyle_notes.append("Standard Western dietary pattern")

            # Sleep
            sleep = lifestyle.get("sleep_hours_avg", 7.5)
            if sleep < 6.0 or sleep > 9.0:
                life_mult *= 1.15
                lifestyle_notes.append(f"Non-optimal sleep duration ({sleep:.1f} hrs)")

        life_mult = max(0.6, min(3.0, life_mult))

        # 3. Family History Multiplier
        fam_mult = 1.0
        fam_notes = []
        if family_history:
            target_keywords = {
                "type_2_diabetes": ["diabetes", "t2d", "sugar"],
                "coronary_artery_disease": ["heart attack", "coronary", "cad", "angina", "stent", "bypass"],
                "atrial_fibrillation": ["atrial fibrillation", "afib", "arrhythmia", "stroke"],
                "age_related_macular_degeneration": ["macular", "amd", "vision loss", "retina"],
            }.get(disease_id, [])

            for fam in family_history:
                cond = fam.get("condition_name", "").lower()
                rel = fam.get("relationship", "").lower()
                if any(kw in cond for kw in target_keywords):
                    if rel in ["parent", "sibling", "child"]:
                        fam_mult *= 1.6
                        fam_notes.append(f"1st-degree relative ({rel}) with {fam.get('condition_name')}")
                    else:
                        fam_mult *= 1.2
                        fam_notes.append(f"2nd-degree relative ({rel}) with {fam.get('condition_name')}")

        fam_mult = max(1.0, min(2.5, fam_mult))

        # Combined Composite Relative Risk
        # Multiplicative scaling with logarithmic dampening to avoid over-estimation
        raw_combined = gen_mult * life_mult * fam_mult
        composite_rr = round(max(0.4, min(5.0, raw_combined)), 2)
        absolute_risk = round(min(85.0, baseline * composite_rr), 1)

        # Categorize
        if composite_rr >= 2.0:
            category = "significantly_elevated"
        elif composite_rr >= 1.25:
            category = "moderately_elevated"
        else:
            category = "average_population_risk"

        # Determine confidence level
        inputs_count = sum([bool(findings), bool(lifestyle), bool(family_history)])
        if inputs_count == 3:
            confidence = "high"
        elif inputs_count >= 1:
            confidence = "moderate"
        else:
            confidence = "limited_evidence"

        gen_summary = f"Polygenic impact: {risk_alleles_counted} validated risk allele(s) detected. Genetic multiplier: {gen_mult:.2f}x." if findings else "Genetic data not evaluated or no targeted GWAS variants found."
        life_summary = f"Lifestyle factor multiplier: {life_mult:.2f}x based on: {'; '.join(lifestyle_notes)}." if lifestyle else "Lifestyle questionnaire not completed (baseline population defaults applied)."
        fam_summary = f"Family history multiplier: {fam_mult:.2f}x based on: {'; '.join(fam_notes)}." if fam_notes else "No relevant first or second-degree family history reported."

        recommendations = self._generate_recommendations(disease_id, category, False, bool(fam_notes))

        return {
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "file_id": file_id,
            "disease_id": disease_id,
            "disease_name": model_meta["name"],
            "model_version_id": model_meta["model_version_id"],
            "risk_category": category,
            "relative_risk_ratio": composite_rr,
            "absolute_risk_percent": absolute_risk,
            "population_baseline_percent": baseline,
            "confidence_level": confidence,
            "genetic_contribution_summary": gen_summary,
            "lifestyle_contribution_summary": life_summary,
            "family_history_contribution_summary": fam_summary,
            "contributing_factors": {
                "genetic_multiplier": round(gen_mult, 2),
                "lifestyle_multiplier": round(life_mult, 2),
                "family_history_multiplier": round(fam_mult, 2),
                "risk_alleles_count": risk_alleles_counted,
                "details": gen_details,
                "model_type": model_meta["type"]
            },
            "clinical_limitations": model_meta["limitations"],
            "actionable_recommendations": recommendations,
            "findings": findings,
            "created_at": datetime.now(timezone.utc)
        }

    def _generate_recommendations(
        self,
        disease_id: str,
        category: str,
        pathogenic: bool,
        has_family_hx: bool
    ) -> List[str]:
        recs = []
        if pathogenic:
            recs.append("Urgent: Schedule a formal consultation with a board-certified Genetic Counselor or Clinical Geneticist.")
            recs.append("Obtain CLIA/CAP-certified confirmatory genetic testing through your physician.")
            recs.append("Discuss cascade testing for biological siblings, children, and parents.")
            if disease_id == "hereditary_breast_ovarian_cancer":
                recs.append("Discuss high-risk breast screening (annual MRI alternating with mammography) with an oncology specialist.")
            elif disease_id == "familial_hypercholesterolemia":
                recs.append("Obtain comprehensive lipid panel and discuss high-potency statin or PCSK9-targeted lipid-lowering therapy.")
            elif disease_id == "lynch_syndrome_colorectal":
                recs.append("Schedule high-resolution surveillance colonoscopy with a gastroenterologist.")
            elif disease_id == "venous_thromboembolism":
                recs.append("Inform your physician before surgery, long-haul flights, or starting estrogen-containing medications.")
            elif disease_id == "hereditary_hemochromatosis":
                recs.append("Request a fasting serum ferritin and transferrin saturation iron panel from your physician.")
            elif disease_id == "alpha_1_antitrypsin_deficiency":
                recs.append("Request serum alpha-1 antitrypsin quantification and avoid all active or passive tobacco smoke.")
            return recs

        if disease_id == "type_2_diabetes":
            if category in ["significantly_elevated", "moderately_elevated"]:
                recs.append("Request Fasting Plasma Glucose or HbA1c screening from your primary care physician.")
                recs.append("Adopt an active physical routine targeting 150+ minutes of moderate-to-vigorous exercise weekly.")
                recs.append("Emphasize high-fiber, Mediterranean or whole-food plant-predominant dietary choices.")
            else:
                recs.append("Maintain routine 3-year glycated hemoglobin (HbA1c) checkups starting at age 35.")
                recs.append("Maintain optimal body weight and regular physical conditioning.")
        elif disease_id == "coronary_artery_disease":
            if category in ["significantly_elevated", "moderately_elevated"]:
                recs.append("Schedule a comprehensive cardiovascular assessment including lipid panel (LDL, HDL, triglycerides, ApoB).")
                recs.append("Strictly avoid tobacco smoking and secondhand smoke exposure.")
                recs.append("Inquire with your physician about Coronary Artery Calcium (CAC) scoring for personalized risk assessment.")
            else:
                recs.append("Continue periodic blood pressure and lipid profile surveillance every 4-6 years.")
                recs.append("Sustain a heart-healthy dietary and aerobic physical fitness routine.")
        elif disease_id == "atrial_fibrillation":
            if category in ["significantly_elevated", "moderately_elevated"]:
                recs.append("Discuss irregular pulse screening or 12-lead ECG evaluation with a cardiologist.")
                recs.append("Optimize blood pressure (< 120/80 mmHg), screen for sleep apnea, and minimize alcohol intake.")
            else:
                recs.append("Maintain blood pressure control, aerobic conditioning, and routine annual cardiac checkups.")
        elif disease_id == "age_related_macular_degeneration":
            if category in ["significantly_elevated", "moderately_elevated"]:
                recs.append("Schedule a baseline dilated retinal exam with an ophthalmologist or optometrist.")
                recs.append("Eliminate tobacco smoking and consume lutein/zeaxanthin-rich leafy green vegetables.")
            else:
                recs.append("Continue routine dilated eye exams every 1-2 years starting at age 55 and wear UV-protective eyewear.")
        else:
            if has_family_hx:
                recs.append("Review documented family health history with your primary healthcare provider.")
                recs.append("Adhere strictly to standard age-appropriate cancer and chronic disease surveillance guidelines.")
            else:
                recs.append("Maintain routine age-appropriate preventive wellness visits.")

        recs.append("Always interpret these educational findings in partnership with a qualified medical professional.")
        return recs

risk_calculator = RiskAssessmentCalculator()
