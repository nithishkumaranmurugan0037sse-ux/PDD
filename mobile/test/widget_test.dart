import 'package:flutter_test/flutter_test.dart';
import 'package:generisk_mobile/models/user_profile.dart';
import 'package:generisk_mobile/models/disease.dart';
import 'package:generisk_mobile/models/risk_assessment.dart';

void main() {
  group('GeneRisk Mobile Model Tests', () {
    test('UserProfile model serialization', () {
      final json = {
        'id': 'usr-123',
        'email': 'patient@generisk.org',
        'full_name': 'Jane Doe',
        'display_name': 'Jane',
        'biological_sex': 'female',
        'ethnicity': 'European',
      };

      final profile = UserProfile.fromJson(json);
      expect(profile.id, 'usr-123');
      expect(profile.email, 'patient@generisk.org');
      expect(profile.biologicalSex, 'female');
    });

    test('Disease model deserialization', () {
      final json = {
        'id': 'type_2_diabetes',
        'name': 'Type 2 Diabetes',
        'category': 'Cardiometabolic',
        'overview': 'Overview text',
        'key_genes': ['TCF7L2', 'PPARG'],
      };

      final disease = Disease.fromJson(json);
      expect(disease.id, 'type_2_diabetes');
      expect(disease.keyGenes.length, 2);
      expect(disease.keyGenes.first, 'TCF7L2');
    });

    test('RiskAssessment model deserialization with findings', () {
      final json = {
        'id': 'assess-001',
        'disease_id': 'coronary_artery_disease',
        'disease_name': 'Coronary Artery Disease',
        'model_version_id': 'CAD_v1.0',
        'risk_category': 'significantly_elevated',
        'relative_risk_ratio': 2.15,
        'absolute_risk_percent': 25.8,
        'population_baseline_percent': 12.0,
        'confidence_level': 'high',
        'genetic_contribution_summary': 'Genetic findings',
        'lifestyle_contribution_summary': 'Lifestyle findings',
        'family_history_contribution_summary': 'Family history findings',
        'clinical_limitations': 'Model limitations',
        'actionable_recommendations': ['Consult cardiologist', 'Lipid panel'],
        'findings': [
          {
            'variant_id': 'rs10757278',
            'gene_symbol': '9p21',
            'chromosome': 'chr9',
            'position': 22124477,
            'reference_allele': 'A',
            'alternate_allele': 'G',
            'user_genotype': 'G/G',
            'clinical_significance': 'Risk Allele',
            'odds_ratio': 1.29,
            'effect_description': '9p21 risk allele',
          }
        ],
        'created_at': '2026-10-29T10:00:00Z',
      };

      final assessment = RiskAssessment.fromJson(json);
      expect(assessment.id, 'assess-001');
      expect(assessment.relativeRiskRatio, 2.15);
      expect(assessment.findings.length, 1);
      expect(assessment.findings.first.geneSymbol, '9p21');
    });
  });
}
